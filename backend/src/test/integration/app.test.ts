import request from 'supertest'
import server, { connectDB } from '../../server'
import { AuthController } from '../../controllers/AuthController';
import { response } from 'express';
import User from '../../models/Usert';
import * as authUtils from '../../utils/auth';
import * as jwtUtils from '../../utils/jwt';

describe('Autentication - create Account', () => {

    it('Should display validation errors when form is empty', async () => {
        const res = await request(server).post('/api/auth/create-account').send({});
        const createMock = jest.spyOn(AuthController, 'createAccount');
        expect(res.status).toBe(400);
        expect(res.body.errors).toBeDefined();
        expect(res.body.errors.length).toBe(3);
        expect(createMock).not.toHaveBeenCalled();
    });

    it('Should return 400 status code when the email is invalid', async () => {
        const res = await request(server).post('/api/auth/create-account').send({
            name: 'Test User',
            email: 'invalid-email',
            password: 'validPassword123'
        });
        const createMock = jest.spyOn(AuthController, 'createAccount');
        expect(res.status).toBe(400);
        expect(res.body.errors).toBeDefined();
        expect(res.body.errors.length).toBe(1);
        expect(createMock).not.toHaveBeenCalled();
    });
    it('Should return 400 status code when the password is less than 8 characters', async () => {
        const res = await request(server).post('/api/auth/create-account').send({
            name: 'Test User',
            email: 'test@test.com',
            password: '1234567'
        });
        const createMock = jest.spyOn(AuthController, 'createAccount');
        expect(res.status).toBe(400);
        expect(res.body).toHaveProperty('errors');
        expect(res.body.errors.length).toBe(1);

        expect(res.body.errors[0].msg).toBe('El password es muy corto, mínimo 8 caracteres');


        expect(res.body.errors).toBeDefined();
        expect(createMock).not.toHaveBeenCalled();
    });
    it('Should register a new user succesfully', async () => {

        const userData = {
            name: 'Test User',
            email: 'test@test.com',
            password: '123456789'
        }
        const res = await request(server).post('/api/auth/create-account').send(userData);

        expect(res.status).toBe(201);
        expect(res.status).not.toBe(400);
        expect(res.body).not.toHaveProperty('errors');

    });

    it('Should return a 409 status code whe a user is already registered', async () => {

        const userData = {
            name: 'Test User',
            email: 'test@test.com',
            password: '123456789'
        }
        const res = await request(server).post('/api/auth/create-account').send(userData);

        expect(res.status).toBe(409);
        expect(res.body).toHaveProperty('error');
        expect(res.body.error).toBe('Un usuario con ese email ya esta registrado');
        expect(res.status).not.toBe(400);
        expect(res.status).not.toBe(200);
        expect(res.body).not.toHaveProperty('errors');

    });

});


describe('Authentication - Account confirmation with Token', () => {

    it('Should display error if token is empty or token is no valid', async () => {
        const response = await request(server)
            .post('/api/auth/confirm-account')
            .send({
                token: 'not_valid'
            });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('errors');
        expect(response.body.errors).toHaveLength(1);
        expect(response.body.errors[0].msg).toBe('Token no válido');
    });

    it('Should confirm account with a valid token', async () => {

        const token = globalThis.cashTrackrConfirmationToken;
        const response = await request(server)
            .post('/api/auth/confirm-account')
            .send({ token });

        expect(response.status).toBe(200);
        expect(response.body).toBe('Cuenta confirmada correctamente');

    });
});


describe('Authentication - Login', () => {


    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('Should display validation errirs when the form is empty', async () => {
        const response = await request(server).post('/api/auth/login').send({})

        const loginMock = jest.spyOn(AuthController, 'login');

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('errors');
        expect(response.body.errors).toHaveLength(2);

        expect(response.body.errors).not.toHaveLength(1);
        expect(loginMock).not.toHaveBeenCalled();
    });

    it('Should return 400 bad request when the email is invalid', async () => {
        const response = await request(server).post('/api/auth/login').send({
            password: '12345678',
            email: 'no_valid'
        })

        const loginMock = jest.spyOn(AuthController, 'login');

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty('errors');
        expect(response.body.errors).toHaveLength(1);

        expect(response.body.errors[0].msg).toBe('Email no valido')

        expect(response.body.errors).not.toHaveLength(2);
        expect(loginMock).not.toHaveBeenCalled();
    });


    it('Should return a 400 error id the user is not found', async () => {
        const response = await request(server).post('/api/auth/login').send({
            password: '12345678',
            email: 'user.not_found@test.com'
        })

        const loginMock = jest.spyOn(AuthController, 'login');

        expect(response.status).toBe(404);
        expect(response.body).toHaveProperty('error');

        expect(response.body.error).toBe('Usuario no encontrado')

    });
    it('Should return a 403 error if the user account is not confirmed', async () => {

        (jest.spyOn(User, 'findOne') as jest.Mock).mockReturnValue({
            id: 1,
            confirmed: false,
            password: 'hashedPassword',
            email: 'user_not_confirmed@test.com'
        })
        const response = await request(server).post('/api/auth/login').send({
            password: '12345678',
            email: 'user_not_confirmed@test.com'
        })

        const loginMock = jest.spyOn(AuthController, 'login');

        expect(response.status).toBe(403);
        expect(response.body).toHaveProperty('error');

        expect(response.body.error).toBe('La cuenta no ha sido confirmada')
        expect(response.status).not.toBe(200);
        expect(response.status).not.toBe(404);
    });

    it('Should return a 403 error if the user account is not confirmed', async () => {

        const userData = {
            name: 'Test',
            password: '12345678',
            email: 'user_not_confirmed@test.com'
        };

        await request(server).post('/api/auth/create-account').send(userData);

        const response = await request(server).post('/api/auth/login').send({
            password: userData.password,
            email: userData.email,
        })

        const loginMock = jest.spyOn(AuthController, 'login');

        expect(response.status).toBe(403);
        expect(response.body).toHaveProperty('error');

        expect(response.body.error).toBe('La cuenta no ha sido confirmada')
        expect(response.status).not.toBe(200);
        expect(response.status).not.toBe(404);
    });

    it('Should return a 401 error if the password is incorrect', async () => {

        (jest.spyOn(User, 'findOne') as jest.Mock).mockReturnValue({
            id: 1,
            confirmed: true,
            password: 'hashedPassword',
        })
        jest.spyOn(authUtils, 'checkPassword').mockResolvedValue(false);

        const response = await request(server).post('/api/auth/login').send({
            password: 'wrongPassword',
            email: 'test@test.com'
        })

        expect(response.status).toBe(401);
        expect(response.body).toHaveProperty('error');

        expect(response.body.error).toBe('Password incorrecto')
        expect(response.status).not.toBe(200);
        expect(response.status).not.toBe(404);
    });

    it('Should return a 401 error if the password is incorrect', async () => {

        const findOne = (jest.spyOn(User, 'findOne') as jest.Mock).mockReturnValue({
            id: 1,
            confirmed: true,
            password: 'hashedPassword',
        })
        const checkPassword = jest.spyOn(authUtils, 'checkPassword').mockResolvedValue(true);
        const generateJWT = jest.spyOn(jwtUtils, 'generateJWT').mockReturnValue('jwt_token');

        const response = await request(server).post('/api/auth/login').send({
            password: 'correctPassword',
            email: 'test@test.com'
        });

        expect(response.status).toBe(200);
        expect(response.body).toEqual('jwt_token');

        expect(findOne).toHaveBeenCalled();
        expect(findOne).toHaveBeenCalledTimes(1);

        expect(checkPassword).toHaveBeenCalled();
        expect(checkPassword).toHaveBeenCalledTimes(1);
        expect(checkPassword).toHaveBeenCalledWith('correctPassword', 'hashedPassword');

        expect(generateJWT).toHaveBeenCalled();
        expect(generateJWT).toHaveBeenCalledTimes(1);
        expect(generateJWT).toHaveBeenCalledWith(1);
    });

})


describe('GET /api/budgets', () => {
    let jwt: string;

    beforeAll(async () => {
        jest.resetAllMocks();
        
        const response = await request(server)
            .post('/api/auth/login')
            .send({
                email: 'test@test.com',
                password: '123456789',
            });

        jwt = response.body;
        expect(response.status).toBe(200);
    });

    it('Should reject unauthenticated access to budgets', async () => {
        const response = await request(server).get('/api/budgets');
        expect(response.status).toBe(401);
        expect(response.body).toEqual({ error: 'No autorizado' });
    });

    it('Should allow authenticated access to budgets with a valid jwt', async () => {
        const response = await request(server)
            .get('/api/budgets')
            .set('Authorization', `Bearer ${jwt}`);  // Formato más estándar

        // Esto debería ser 200 si el acceso es exitoso
        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(0);  // O lo que corresponda
    });
});
