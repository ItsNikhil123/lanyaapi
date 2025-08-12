//Step 1: Import modules
import express from "express";
import mysql from "mysql2/promise";

//Step 2: Create an Express app
const app = express()
app.use(express.json())

//Step 3: Establish MySQL connnection pool
const connection = mysql.createPool({
    host: 'localhost',
    user:'root',
    password:'root@123',
    database: 'inventory'
})
//Step 4: Simple API endpoints
app.get('/items', async (req,res)=>{
    const [items] = await connection.query('SELECT *from groceries')
    try{
        res.json({message: 'items fetched', items})
    }
    catch(e){
        res.status(500).json({message: 'item not found'})
    }
})
app.post('/items', async (req,res) => {
    try {
        const { item, quantity } = req.body;
        const [result] = await connection.query(
            'INSERT INTO groceries (item, quantity) VALUES (?, ?)', [item,quantity])
            res.json({message : 'item created',result})
        }
        catch(error){
            res.status(500).json({message: 'error occured while adding'})
        }
})

app.put('/items/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const { item, quantity } = req.body;
        const [result] = await connection.query(
            'UPDATE groceries SET item = ?, quantity = ? WHERE id = ?',
            [item, quantity, id]
        );
        result.affectedRows > 0
            ? res.json({ message: 'Item updated', result })
            : res.status(404).json({ message: 'Item not found' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating item', error });
    }
});

app.delete('/items/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await connection.query(
            'DELETE FROM groceries WHERE id = ?',
            [id]
        );
        result.affectedRows > 0
            ? res.json({ message: 'Item deleted', result })
            : res.status(404).json({ message: 'Item not found' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting item', error });
    }
});

//Step 5: Start the server
app.listen(3000,()=>console.log('app listening on port 3000'))
