import { exit } from 'node:process'
import { db } from "../config/db";

const clearData = async () => {
    try {
        await db.sync( { force:  true} )
        console.log( 'Datos elimindados correctamente' );
        exit(0)
    } catch (error) {
        // console.log( error );
        exit();
    }
}
if (process.argv[2] === '--clear') {
    clearData();
}