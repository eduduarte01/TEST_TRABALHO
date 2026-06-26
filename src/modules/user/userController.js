import { registerUser, loginUser, getUserProfile, updateUserProfile } from './userService.js';

export const register = async (req, res) => {
    const { username, email, password, confirmPassword, fullName } = req.body;
    try {
        await registerUser(username, email, password, confirmPassword, fullName);
        req.flash("success", "Conta criada com sucesso!");
        res.redirect("/login");
    } catch (error) {
        console.error(error);
        req.flash("error", error.message);
        res.redirect("/register");
    }
};

export const login = async (req, res) => {
    try {
        const { login: loginIdentifier, password } = req.body;
        const user = await loginUser(loginIdentifier, password);
        req.session.user = user.toJSON();
        res.redirect("/feed");
    } catch (error) {
        console.error("erro real aqui :", error);
        req.flash("error", error.message);
        res.redirect("/login");
    }
};

export const logout = (req, res) => {
    req.session.destroy(() => {
        res.redirect("/");
    });
};

export const getProfile = async (userId) => {
    try {
        return await getUserProfile(userId);
    } catch (error) {
        console.error(error);
        throw new Error("Erro ao buscar perfil do usuário");
    }
};

export const updateProfile = async (req, res) => {
    try {
        const { fullName, bio, username } = req.body;
        const userId = req.session.user.id;
        const file = req.file;

        const updatedUser = await updateUserProfile(userId, { fullName, bio, username, file });

        req.session.user = updatedUser.toJSON();

        req.flash("success", "Perfil atualizado com sucesso!");
        res.redirect("/profile/edit");
    } catch (error) {
        console.error(error);
        req.flash("error", error.message);
        res.redirect("/profile/edit");
    }
};
