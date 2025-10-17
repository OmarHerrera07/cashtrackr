import { BudgetController } from "../../../controllers/BudgetController"
import Budget from "../../../models/Budget"
import Expense from "../../../models/Expense"
import { budgets } from "../../mocks/budgets"
import { createRequest, createResponse } from "node-mocks-http"

jest.mock('../../../models/Budget', () => ({
    findAll: jest.fn(),
    create: jest.fn(),
    findByPk: jest.fn(),
}));

describe('BudgetController.getAll', () => {

    beforeEach(() => {
        (Budget.findAll as jest.Mock).mockReset();
        (Budget.findAll as jest.Mock).mockImplementation((options) => {
            const updateBudgets = budgets.filter(budget => budget.userId === options.where.userId);
            return Promise.resolve(updateBudgets)
        })
    })

    afterAll(() => {
        console.log('Finalizando test');
    })


    it('Should retrieve 2 budgets for user with ID 1', async () => {
        const req = createRequest({
            method: 'GET',
            url: '/api/budgets',
            user: { id: 1 }
        });

        const res = createResponse();

        await BudgetController.getAll(req, res);

        const data = res._getJSONData();

        expect(data).toHaveLength(2);

        expect(res.statusCode).toBe(200);

    });
    it('Should retrieve 1 budget for user with ID 2', async () => {
        const req = createRequest({
            method: 'GET',
            url: '/api/budgets',
            user: { id: 2 }
        });

        const res = createResponse();
        const updateBudgets = budgets.filter(budget => budget.userId === req.user.id);

        (Budget.findAll as jest.Mock).mockResolvedValue(updateBudgets);

        await BudgetController.getAll(req, res);

        const data = res._getJSONData();

        expect(data).toHaveLength(1);

        expect(res.statusCode).toBe(200);

    });

    it('Should retrieve 0 budgets for user with ID 2', async () => {
        const req = createRequest({
            method: 'GET',
            url: '/api/budgets',
            user: { id: 10 }
        });

        const res = createResponse();
        const updateBudgets = budgets.filter(budget => budget.userId === req.user.id);

        (Budget.findAll as jest.Mock).mockResolvedValue(updateBudgets);

        await BudgetController.getAll(req, res);

        const data = res._getJSONData();

        expect(data).toHaveLength(0);

        expect(res.statusCode).toBe(200);

    });

    it('Should handle errors ehwn fetching budgets', async () => {
        const req = createRequest({
            method: 'GET',
            url: '/api/budgets',
            user: { id: 10 }
        });
        const res = createResponse();
        (Budget.findAll as jest.Mock).mockRejectedValue(new Error('Error desde test'));

        await BudgetController.getAll(req, res);

        expect(res.statusCode).toBe(500)
    })
})

describe('BudgetController.create', () => {
    it('Should create a new budget and respond with statusCOde 201', async () => {

        const MockBudget = {
            save: jest.fn().mockResolvedValue(true)
        };

        (Budget.create as jest.Mock).mockResolvedValue(MockBudget);

        const req = createRequest({
            method: 'POST',
            url: '/api/budgets',
            user: { id: 10 },
            body: {
                name: 'Presupuesto prueba',
                amount: 200
            }
        });
        const res = createResponse();
        await BudgetController.create(req, res);

        const data = res._getJSONData();
        expect(res.statusCode).toBe(201);
        expect(data).toBe('Presupuesto Creado Correctamente');
        expect(MockBudget.save).toHaveBeenCalled();
        expect(MockBudget.save).toHaveBeenCalledTimes(1);
        // expect(MockBudget.save).toHaveBeenCalledWith(req.body);
    });
    it('Should create a new budget and respond with statusCOde 201', async () => {

        const MockBudget = {
            save: jest.fn()
        };


        (Budget.create as jest.Mock).mockRejectedValue(new Error);

        const req = createRequest({
            method: 'POST',
            url: '/api/budgets',
            user: { id: 10 },
            body: {
                name: 'Presupuesto prueba',
                amount: 200
            }
        });
        const res = createResponse();
        await BudgetController.create(req, res);

        const data = res._getJSONData();

        expect(res.statusCode).toBe(500);
        expect(data).toEqual({ error: 'Hubo un error' });
        expect(MockBudget.save).not.toHaveBeenCalled();

    });


});

describe('BudgetController.getById', () => {
    beforeEach(() => {
        // (Budget.findByPk as jest.Mock).mockReset();
        (Budget.findByPk as jest.Mock).mockImplementation((id) => {
            const budget = budgets.filter(budget => budget.id === id)[0];
            return Promise.resolve(budget);
        })
    })
    it('Should return a budge with ID 1 and 3 expenses', async () => {
        const req = createRequest({
            method: 'GET',
            url: '/api/budgets/:budgetId',
            budget: { id: 1 }
        });

        const res = createResponse();

        await BudgetController.getById(req, res);

        const data = res._getJSONData();

        expect(data.expenses).toHaveLength(3);

        expect(Budget.findByPk).toHaveBeenCalledTimes(1);
        expect(Budget.findByPk).toHaveBeenCalledWith(req.budget.id, {
            include: [Expense]
        });
    });
    it('Should return a budge with ID 2 and 2 expenses', async () => {
        const req = createRequest({
            method: 'GET',
            url: '/api/budgets/:budgetId',
            budget: { id: 2 }
        });

        const res = createResponse();

        await BudgetController.getById(req, res);

        const data = res._getJSONData();

        expect(data.expenses).toHaveLength(2);
    });
});

describe('BudgetController.updateById', () => {
    it('Should update the budget and return a success message', async () => {
        const budgetMock = {
            update: jest.fn().mockResolvedValue(true)
        }

        const req = createRequest({
            method: 'PUT',
            url: '/api/budgets/:budgetId',
            budget: budgetMock,
            body: { name: 'Presupuesto actualizado', amount: 500 }
        });

        const res = createResponse();

        await BudgetController.updateById(req, res);

        const data = res._getJSONData();
        expect(res.statusCode).toBe(200);
        expect(data).toBe('Presupuesto actualizado correctamente');
        expect(budgetMock.update).toHaveBeenCalledTimes(1);
        expect(budgetMock.update).toHaveBeenCalledWith(req.body);


    })
})
describe('BudgetController.deleteById', () => {
    it('Should delete a budget with ID 1 and return a success message', async () => {
        const budgetMock = {
            destroy: jest.fn().mockResolvedValue(true)
        }

        const req = createRequest({
            method: 'DELETE',
            url: '/api/budgets/:budgetId',
            budget: budgetMock,
            params: {
                budgetId: 1
            },
        });

        const res = createResponse();

        await BudgetController.deleteById(req, res);

        const data = res._getJSONData();
        expect(res.statusCode).toBe(200);
        expect(data).toBe('Presupuesto eliminado correctamente');
        expect(budgetMock.destroy).toHaveBeenCalledTimes(1);
        // expect(budgetMock.destroy).toHaveBeenCalledWith(req.body);


    })
})