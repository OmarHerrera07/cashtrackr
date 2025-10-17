import express from 'express' 
import colors from 'colors'
import morgan from 'morgan'
import { db } from './config/db';
import budgetRouter from './routes/budgetRouter'
import authRouter from './routes/authRouter'
import { limiter } from './config/limiter';

export async function connectDB() {

    try{
        await db.authenticate();
        db.sync();
        console.log( colors.blue.bold('Conexión exitosa a la BD') );
        
    } catch( error ){
        console.log( colors.red.bold('Error durante la conexión a la base de datos') );
        console.log( error );
        
    }
    
}

connectDB();

const app = express()

app.use(morgan('dev'))

app.use(express.json())

app.use(limiter)

app.use('/api/budgets',budgetRouter);
app.use('/api/auth',authRouter);

app.use('/', (req, res) => {
    res.send('API is running...')
});




export default app