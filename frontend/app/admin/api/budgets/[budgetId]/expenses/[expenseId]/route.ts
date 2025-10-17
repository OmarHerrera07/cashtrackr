import { verifySession } from "@/src/auth/dal";
import getToken from "@/src/auth/token";
import { error } from 'console';

export async function GET(request: Request, {params} : {params: {budgetId : string, expenseId: string}}) {
    await verifySession();
    const resolvedParams = await params;
    const token = await getToken();
    const url = `${process.env.API_URL}/budgets/${resolvedParams.budgetId}/expenses/${resolvedParams.expenseId}`;

    const req = await fetch(url,{
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    const json = await req.json();

    if(!req.ok) {
        return Response.json(json.error)
    }

    return Response.json(json)
}

