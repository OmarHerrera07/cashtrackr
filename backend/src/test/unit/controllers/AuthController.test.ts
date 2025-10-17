
import { createRequest, createResponse } from "node-mocks-http"
import { AuthController } from "../../../controllers/AuthController";
import User from "../../../models/Usert";
import { checkPassword, hashPassword } from "../../../utils/auth";
import { generateToken } from "../../../utils/token";
import { AuthEmail } from "../../../emails/AuthEmail";
import { token } from "morgan";
import { generateJWT } from "../../../utils/jwt";

jest.mock('../../../models/Usert');
jest.mock('../../../utils/auth');
jest.mock('../../../utils/token');
jest.mock('../../../utils/jwt');



describe('AuthController.register', () => {

    beforeAll(() => {
        jest.resetAllMocks();
    });

    it('Should return a 409 status and an erro message if the email is already registered', async () => {

        (User.findOne as jest.Mock).mockResolvedValue(true);

        const req = createRequest({
            method: 'POST',
            url: '/api/auth/create-acccount',
            body: {
                email: 'test@test.com',
                password: 'testpassword',
                name: "test name"
            }
        });

        const res = createResponse();

        await AuthController.createAccount(req, res);

        const data = res._getJSONData();

        expect(res.statusCode).toBe(409);
        expect(data).toHaveProperty('error');
        expect(data.error).toBe('Un usuario con ese email ya esta registrado');
        expect(User.findOne).toHaveBeenCalled();
        expect(User.findOne).toHaveBeenCalledTimes(1);
    });
    it('Should register a new user and return a success message', async () => {

        (User.findOne as jest.Mock).mockResolvedValue(null); // Si de deja con null de igual manera funciona

        const req = createRequest({
            method: 'POST',
            url: '/api/auth/create-acccount',
            body: {
                email: 'test@test.com',
                password: 'testpassword'
            }
        });

        const res = createResponse();

        const mockUser = { ...req.body, save: jest.fn() };

        (User.create as jest.Mock).mockResolvedValue(mockUser);
        (hashPassword as jest.Mock).mockResolvedValue('hashedpassword');
        (generateToken as jest.Mock).mockReturnValue('123456');
        jest.spyOn(AuthEmail, 'sendConfirmationEmail').mockImplementation(() => Promise.resolve());

        await AuthController.createAccount(req, res);

        const data = res._getJSONData();

        expect(User.create).toHaveBeenCalledWith(req.body);
        expect(User.create).toHaveBeenCalledTimes(1);
        expect(mockUser.save).toHaveBeenCalled();
        expect(mockUser.password).toBe('hashedpassword');
        expect(mockUser.token).toBe('123456');
        expect(AuthEmail.sendConfirmationEmail).toHaveBeenCalledWith
            (
                {
                    name: req.body.name,
                    email: req.body.email,
                    token: '123456'
                });

        expect(res.statusCode).toBe(201);
    });


});


describe('AuthController.login', () => {

    it('Should return a 404 if user is not found', async () => {

        (User.findOne as jest.Mock).mockResolvedValue(null);

        const req = createRequest({
            method: 'POST',
            url: '/api/auth/login',
            body: {
                email: 'test@test.com',
                password: 'testpassword',
            }
        });

        const res = createResponse();

        await AuthController.login(req, res);

        const data = res._getJSONData();

        expect(res.statusCode).toBe(404);
        expect(data).toEqual({ error: 'Usuario no encontrado' });

    });
    it('Should return a 403 if the account has not been confirmed', async () => {

        (User.findOne as jest.Mock).mockResolvedValue({
            id: 1,
            name: 'Test User',
            email: 'test@test.com',
            password: 'password',
            confirmed: false,
        });

        const req = createRequest({
            method: 'POST',
            url: '/api/auth/login',
            body: {
                email: 'test@test.com',
                password: 'testpassword',
            }
        });

        const res = createResponse();

        await AuthController.login(req, res);

        const data = res._getJSONData();

        expect(res.statusCode).toBe(403);
        expect(data).toEqual({ error: 'La cuenta no ha sido confirmada' });

    });
    it('Should return a 401 if the password is incorrect', async () => {

        (User.findOne as jest.Mock).mockResolvedValue({
            id: 1,
            name: 'Test User',
            email: 'test@test.com',
            password: 'password',
            confirmed: true,
        });

        const req = createRequest({
            method: 'POST',
            url: '/api/auth/login',
            body: {
                email: 'test@test.com',
                password: 'testpassword',
            }
        });

        const res = createResponse();

        (checkPassword as jest.Mock).mockResolvedValue(false);

        await AuthController.login(req, res);

        const data = res._getJSONData();

        expect(res.statusCode).toBe(401);
        expect(data).toEqual({ error: 'Password incorrecto' });
        expect(checkPassword).toHaveBeenCalledWith('testpassword', 'password');

    });

    it('Should return a JWT if autehntication is succesful ', async () => {


        const req = createRequest({
            method: 'POST',
            url: '/api/auth/login',
            body: {
                email: 'test@test.com',
                password: 'password',
            }
        });

        const res = createResponse();

        const fakejwt = 'valid.jwt.token';
        (User.findOne as jest.Mock).mockResolvedValue({
            id: 1,
            name: 'Test User',
            email: 'test@test.com',
            password: 'password',
            confirmed: true,
        });

        (checkPassword as jest.Mock).mockResolvedValue(true);
        (generateJWT as jest.Mock).mockReturnValue(fakejwt);


        await AuthController.login(req, res);

        const data = res._getJSONData();

        expect(res.statusCode).toBe(200);
        expect(data).toEqual(fakejwt);
        expect(generateJWT).toHaveBeenCalledWith(1);
        expect(generateJWT).toHaveBeenCalledTimes(1);

    });
});