import pkg from 'sequelize';
const { Op } = pkg;
import User from './userModel.js';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

export const registerUser = async (username, email, password, confirmPassword, fullName) => {
    if (password !== confirmPassword) {
        throw new Error("As senhas não coincidem.");
    }

    const emailExists = await User.findOne({ where: { email } });
    if (emailExists) {
        throw new Error("Este e-mail já está cadastrado.");
    }

    const usernameExists = await User.findOne({ where: { username } });
    if (usernameExists) {
        throw new Error("Este nome de usuário já está em uso.");
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    await User.create({
        username,
        email,
        password: hashedPassword,
        fullName
    });
};

export const loginUser = async (loginIdentifier, password) => {
    const user = await User.findOne({
        where: {
            [Op.or]: [{ email: loginIdentifier }, { username: loginIdentifier }]
        }
    });

    if (!user || !(await bcrypt.compare(password, user.password)) || user.isBlocked) {
        throw new Error("E-mail/Usuário ou senha incorretos ou usuário bloqueado.");
    }
    return user;
};

export const getUserProfile = async (userId) => {
    const user = await User.findByPk(userId, {
        attributes: ["id", "username", "email", "fullName", "bio", "profilePicture"]
    });
    if (!user) {
        throw new Error("Usuário não encontrado.");
    }
    return user;
};

export const updateUserProfile = async (userId, { fullName, bio, username, file }) => {
    const updateData = { fullName, bio };

    if (username) {
        const existingUserWithUsername = await User.findOne({ where: { username, id: { [Op.ne]: userId } } });
        if (existingUserWithUsername) {
            throw new Error("Este nome de usuário já está em uso por outro usuário.");
        }
        updateData.username = username;
    }

    if (file) {
        updateData.profilePicture = file.filename;
    }

    const oldUser = await User.findByPk(userId);
    if (!oldUser) {
        throw new Error("Usuário não encontrado.");
    }

    await User.update(updateData, { where: { id: userId } });

    if (file && oldUser.profilePicture && oldUser.profilePicture !== "default-profile.png") {
        const oldProfilePicPath = path.join(process.cwd(), "src/public/uploads/profiles", oldUser.profilePicture);
        fs.unlink(oldProfilePicPath, (err) => {
            if (err) console.error("Erro ao apagar a foto de perfil antiga:", err);
            else console.log("Foto de perfil antiga apagada:", oldProfilePicPath);
        });
    }

    return await getUserProfile(userId);
};
