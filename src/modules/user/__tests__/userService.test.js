import { describe, it, expect, vi, beforeEach } from 'vitest';
import { registerUser, loginUser, getUserProfile, updateUserProfile } from '../userService.js';
import User from '../userModel.js';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import pkg from 'sequelize';
const { Op } = pkg;

// Mockar as dependências
vi.mock('../userModel.js');
vi.mock('bcryptjs');
vi.mock('fs');
vi.mock('path');

describe('userService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    // Testes para registerUser
    describe('registerUser', () => {
        it('deve registrar um usuário com sucesso', async () => {
            User.findOne.mockResolvedValue(null);
            bcrypt.genSalt.mockResolvedValue('salt');
            bcrypt.hash.mockResolvedValue('hashedPassword');
            User.create.mockResolvedValue({});

            await registerUser('testuser', 'test@example.com', 'password123', 'password123', 'Test User');

            expect(User.findOne).toHaveBeenCalledTimes(2);
            expect(bcrypt.genSalt).toHaveBeenCalledWith(10);
            expect(bcrypt.hash).toHaveBeenCalledWith('password123', 'salt');
            expect(User.create).toHaveBeenCalledWith({
                username: 'testuser',
                email: 'test@example.com',
                password: 'hashedPassword',
                fullName: 'Test User',
            });
        });

        it('não deve registrar se as senhas não coincidirem', async () => {
            await expect(registerUser('testuser', 'test@example.com', 'password123', 'differentPassword', 'Test User'))
                .rejects.toThrow('As senhas não coincidem.');
            expect(User.findOne).not.toHaveBeenCalled();
            expect(User.create).not.toHaveBeenCalled();
        });

        it('não deve registrar se o email já existir', async () => {
            User.findOne.mockResolvedValueOnce({ email: 'test@example.com' }); // Email existe

            await expect(registerUser('testuser', 'test@example.com', 'password123', 'password123', 'Test User'))
                .rejects.toThrow('Este e-mail já está cadastrado.');
            expect(User.findOne).toHaveBeenCalledWith({ where: { email: 'test@example.com' } });
            expect(User.create).not.toHaveBeenCalled();
        });

        it('não deve registrar se o username já existir', async () => {
            User.findOne.mockResolvedValueOnce(null); // Email não existe
            User.findOne.mockResolvedValueOnce({ username: 'testuser' }); // Username existe

            await expect(registerUser('testuser', 'test@example.com', 'password123', 'password123', 'Test User'))
                .rejects.toThrow('Este nome de usuário já está em uso.');
            expect(User.findOne).toHaveBeenCalledWith({ where: { username: 'testuser' } });
            expect(User.create).not.toHaveBeenCalled();
        });
    });

    // Testes para loginUser
    describe('loginUser', () => {
        const mockUser = { id: 1, username: 'testuser', email: 'test@example.com', password: 'hashedPassword', isBlocked: false, toJSON: () => ({ id: 1, username: 'testuser', email: 'test@example.com' }) };

        it('deve logar um usuário com sucesso por email', async () => {
            User.findOne.mockResolvedValue(mockUser);
            bcrypt.compare.mockResolvedValue(true);

            const user = await loginUser('test@example.com', 'password123');

            expect(User.findOne).toHaveBeenCalledWith({
                where: expect.any(Object)
            });
            expect(bcrypt.compare).toHaveBeenCalledWith('password123', 'hashedPassword');
            expect(user).toEqual(mockUser);
        });

        it('deve logar um usuário com sucesso por username', async () => {
            User.findOne.mockResolvedValue(mockUser);
            bcrypt.compare.mockResolvedValue(true);

            const user = await loginUser('testuser', 'password123');

            expect(User.findOne).toHaveBeenCalledWith({
                where: expect.any(Object)
            });
            expect(bcrypt.compare).toHaveBeenCalledWith('password123', 'hashedPassword');
            expect(user).toEqual(mockUser);
        });

        it('não deve logar com credenciais inválidas (usuário não encontrado)', async () => {
            User.findOne.mockResolvedValue(null);

            await expect(loginUser('nonexistent@example.com', 'password123'))
                .rejects.toThrow('E-mail/Usuário ou senha incorretos ou usuário bloqueado.');
            expect(bcrypt.compare).not.toHaveBeenCalled();
        });

        it('não deve logar com credenciais inválidas (senha incorreta)', async () => {
            User.findOne.mockResolvedValue(mockUser);
            bcrypt.compare.mockResolvedValue(false);

            await expect(loginUser('test@example.com', 'wrongpassword'))
                .rejects.toThrow('E-mail/Usuário ou senha incorretos ou usuário bloqueado.');
            expect(bcrypt.compare).toHaveBeenCalledWith('wrongpassword', 'hashedPassword');
        });

        it('não deve logar se o usuário estiver bloqueado', async () => {
            const blockedUser = { ...mockUser, isBlocked: true };
            User.findOne.mockResolvedValue(blockedUser);
            bcrypt.compare.mockResolvedValue(true);

            await expect(loginUser('test@example.com', 'password123'))
                .rejects.toThrow('E-mail/Usuário ou senha incorretos ou usuário bloqueado.');
        });
    });

    // Testes para getUserProfile
    describe('getUserProfile', () => {
        const mockUser = { id: 1, username: 'testuser', email: 'test@example.com', toJSON: () => ({ id: 1, username: 'testuser', email: 'test@example.com' }) };

        it('deve retornar o perfil do usuário com sucesso', async () => {
            User.findByPk.mockResolvedValue(mockUser);

            const user = await getUserProfile(1);

            expect(User.findByPk).toHaveBeenCalledWith(1, {
                attributes: ["id", "username", "email", "fullName", "bio", "profilePicture"]
            });
            expect(user).toEqual(mockUser);
        });

        it('deve lançar um erro se o usuário não for encontrado', async () => {
            User.findByPk.mockResolvedValue(null);

            await expect(getUserProfile(999))
                .rejects.toThrow('Usuário não encontrado.');
        });
    });

    // Testes para updateUserProfile
    describe('updateUserProfile', () => {
        const mockOldUser = { id: 1, username: 'olduser', email: 'old@example.com', profilePicture: 'old-profile.png', toJSON: () => ({ id: 1, username: 'olduser', email: 'old@example.com' }) };
        const mockUpdatedUser = { id: 1, username: 'newuser', email: 'old@example.com', fullName: 'New Name', bio: 'New Bio', profilePicture: 'new-profile.png', toJSON: () => ({ id: 1, username: 'newuser', email: 'old@example.com', fullName: 'New Name', bio: 'New Bio', profilePicture: 'new-profile.png' }) };

        beforeEach(() => {
            User.findByPk.mockResolvedValue(mockOldUser);
            User.update.mockResolvedValue([1]); // Indica que 1 linha foi atualizada
            vi.spyOn(User, 'findOne').mockResolvedValue(null); // Para evitar conflito de username
            vi.spyOn(fs, 'unlink').mockImplementation((path, callback) => callback(null));
            vi.spyOn(path, 'join').mockReturnValue('/mock/path/to/old-profile.png');
            vi.spyOn(global.console, 'error').mockImplementation(() => {}); // Suprimir console.error
            vi.spyOn(global.console, 'log').mockImplementation(() => {}); // Suprimir console.log
        });

        it('deve atualizar o perfil do usuário com sucesso (sem imagem)', async () => {
            User.findByPk.mockResolvedValueOnce(mockOldUser); // oldUser
            User.findByPk.mockResolvedValueOnce(mockUpdatedUser); // updatedUser para getUserProfile

            const updated = await updateUserProfile(1, { fullName: 'New Name', bio: 'New Bio', username: 'newuser', file: null });

            expect(User.update).toHaveBeenCalledWith(
                { fullName: 'New Name', bio: 'New Bio', username: 'newuser' },
                { where: { id: 1 } }
            );
            expect(fs.unlink).not.toHaveBeenCalled();
            expect(updated).toEqual(mockUpdatedUser);
        });

        it('deve atualizar o perfil do usuário com nova imagem e remover a antiga', async () => {
            const file = { filename: 'new-profile.png' };
            const oldUserWithPic = { ...mockOldUser, profilePicture: 'old-profile.png' };
            User.findByPk.mockResolvedValueOnce(oldUserWithPic); // oldUser
            User.findByPk.mockResolvedValueOnce(mockUpdatedUser); // updatedUser para getUserProfile

            const updated = await updateUserProfile(1, { fullName: 'New Name', bio: 'New Bio', username: 'newuser', file });

            expect(User.update).toHaveBeenCalledWith(
                { fullName: 'New Name', bio: 'New Bio', username: 'newuser', profilePicture: 'new-profile.png' },
                { where: { id: 1 } }
            );
            expect(fs.unlink).toHaveBeenCalledWith('/mock/path/to/old-profile.png', expect.any(Function));
            expect(updated).toEqual(mockUpdatedUser);
        });

        it('não deve remover a imagem antiga se for a default', async () => {
            const file = { filename: 'new-profile.png' };
            const oldUserWithDefaultPic = { ...mockOldUser, profilePicture: 'default-profile.png' };
            User.findByPk.mockResolvedValueOnce(oldUserWithDefaultPic); // oldUser
            User.findByPk.mockResolvedValueOnce(mockUpdatedUser); // updatedUser para getUserProfile

            await updateUserProfile(1, { fullName: 'New Name', bio: 'New Bio', username: 'newuser', file });

            expect(fs.unlink).not.toHaveBeenCalled();
        });

        it('deve lançar um erro se o novo username já estiver em uso por outro usuário', async () => {
            User.findOne.mockResolvedValueOnce({ id: 2, username: 'existinguser' }); // Outro usuário com o mesmo username

            await expect(updateUserProfile(1, { fullName: 'New Name', bio: 'New Bio', username: 'existinguser', file: null }))
                .rejects.toThrow('Este nome de usuário já está em uso por outro usuário.');
            expect(User.update).not.toHaveBeenCalled();
        });

        it('deve lançar um erro se o usuário a ser atualizado não for encontrado', async () => {
            User.findByPk.mockResolvedValueOnce(null); // oldUser não encontrado

            await expect(updateUserProfile(999, { fullName: 'New Name', bio: 'New Bio', username: 'newuser', file: null }))
                .rejects.toThrow('Usuário não encontrado.');
            expect(User.update).not.toHaveBeenCalled();
        });

        it('deve lidar com erro ao apagar a foto de perfil antiga', async () => {
            const file = { filename: 'new-profile.png' };
            const oldUserWithPic = { ...mockOldUser, profilePicture: 'old-profile.png' };
            User.findByPk.mockResolvedValueOnce(oldUserWithPic); // oldUser
            User.findByPk.mockResolvedValueOnce(mockUpdatedUser); // updatedUser para getUserProfile
            fs.unlink.mockImplementation((path, callback) => callback(new Error('Erro de unlink')));

            await updateUserProfile(1, { fullName: 'New Name', bio: 'New Bio', username: 'newuser', file });

            expect(fs.unlink).toHaveBeenCalled();
            expect(console.error).toHaveBeenCalledWith('Erro ao apagar a foto de perfil antiga:', expect.any(Error));
        });
    });
});
