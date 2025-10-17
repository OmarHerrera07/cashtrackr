import { createRequest, createResponse } from "node-mocks-http"
import Expense from "../../../models/Expense";
import { ExpensesController } from "../../../controllers/ExpenseController";
import { expenses } from "../../mocks/expenses";

jest.mock('../../../models/Expense', () => ({
    create: jest.fn(),
    findByPk: jest.fn(),
}));

describe('ExpensesController.create', () => {
    it('Should create a new expense successfully', async () => {

        const expenseMock = {
            save: jest.fn().mockResolvedValue(true)
        };

        (Expense.create as jest.Mock).mockResolvedValue(expenseMock);

        const req = createRequest({
            method: 'POST',
            url: '/api/budgets/:budgetId/expenses',
            budget: { id: 1 },
            body: {
                name: 'test expense',
                amount: 50,
            }
        });

        const res = createResponse();

        await ExpensesController.create(req, res);

        const data = res._getJSONData();
        console.log(data);

        expect(res.statusCode).toBe(201);
        expect(data).toBe('Gasto agregado correctamente');
        expect(expenseMock.save).toHaveBeenCalled();
        expect(expenseMock.save).toHaveBeenCalledTimes(1)
        expect(Expense.create).toHaveBeenCalledWith(req.body);

    })
    it('Should handle expense creation Error', async () => {

        const expenseMock = {
            save: jest.fn(),
        };

        (Expense.create as jest.Mock).mockRejectedValue(new Error)

        const req = createRequest({
            method: 'POST',
            url: '/api/budgets/:budgetId/expenses',
            budget: { id: 1 },
            body: {
                name: 'test expense',
                amount: 50,
            }
        });

        const res = createResponse();

        await ExpensesController.create(req, res);

        const data = res._getJSONData();
        console.log(data);

        expect(res.statusCode).toBe(500);
        expect(data).toStrictEqual({ error: 'Hubo un error' });
        expect(expenseMock.save).not.toHaveBeenCalled();
        expect(expenseMock.save).toHaveBeenCalledTimes(0)

    })
})

describe('ExpensesController.getById', () => {
    it('Should return the expense with ID 1', async () => {
        const req = createRequest({
            method: 'GET',
            url: '/api/budgets/:budgetId/expenses/:expenseId',
            expense: expenses[0]
        });

        const res = createResponse();

        await ExpensesController.getById(req, res);
        const data = res._getJSONData();


        expect(res.statusCode).toBe(200);
        expect(data).toEqual(expenses[0]);
    });
});

describe('ExpensesController.updateById', () => {
    it('Should update the expense with ID 1', async () => {
        const expenseMock = {
            ...expenses[0],
            update: jest.fn().mockResolvedValue(true),
        };

        (Expense.findByPk as jest.Mock).mockResolvedValue(expenseMock);

        const req = createRequest({
            method: 'PUT',
            url: '/api/budgets/:budgetId/expenses/:expenseId',
            expense: expenseMock,
            body: {
                name: 'Updated Expense',
                amount: 999
            }
        });

        const res = createResponse();

        await ExpensesController.updateById(req, res);
        const data = res._getJSONData();


        expect(res.statusCode).toBe(200);
        expect(data).toEqual('Gasto actualizado');
        expect(expenseMock.update).toHaveBeenCalledWith(req.body);
        expect(expenseMock.update).toHaveBeenCalledTimes(1);

    });
});
describe('ExpensesController.deleteById', () => {
    it('Should delete and return a success message', async () => {
        const expenseMock = {
            ...expenses[0],
            destroy: jest.fn().mockResolvedValue(true),
        };

        (Expense.findByPk as jest.Mock).mockResolvedValue(expenseMock);

        const req = createRequest({
            method: 'DELETE',
            url: '/api/budgets/:budgetId/expenses/:expenseId',
            expense: expenseMock,
        });

        const res = createResponse();

        await ExpensesController.deleteById(req, res);
        const data = res._getJSONData();


        expect(res.statusCode).toBe(200);
        expect(data).toEqual('Gasto eliminado');
        expect(expenseMock.destroy).toHaveBeenCalledTimes(1);

    });
});