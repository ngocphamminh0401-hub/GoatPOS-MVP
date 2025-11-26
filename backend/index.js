const express = require('express');
const sql = require('mssql');
const cors = require('cors');
const http = require('http');
const { Server } = require("socket.io");

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*" }
});

// CẤU HÌNH SQL (Thay đổi mật khẩu của bạn ở đây)
const dbConfig = {
    user: 'sa',
    password: 'YourPassword123', // <--- SỬA MẬT KHẨU Ở ĐÂY
    server: 'localhost', 
    database: 'GoatRestaurantMVP',
    options: { trustServerCertificate: true }
};

app.get('/api/products', async (req, res) => {
    try {
        await sql.connect(dbConfig);
        const result = await sql.query`SELECT * FROM Products`;
        res.json(result.recordset);
    } catch (err) { res.status(500).send(err.message); }
});

app.post('/api/orders', async (req, res) => {
    const { tableName, items, total } = req.body;
    try {
        let pool = await sql.connect(dbConfig);
        const transaction = new sql.Transaction(pool);
        await transaction.begin();

        const orderResult = await new sql.Request(transaction)
            .query(`INSERT INTO Orders (TableName, TotalAmount) OUTPUT INSERTED.OrderID VALUES (N'${tableName}', ${total})`);
        
        const newOrderId = orderResult.recordset[0].OrderID;

        for (const item of items) {
            await new sql.Request(transaction)
                .query(`INSERT INTO OrderDetails (OrderID, ProductName, Quantity, Price) 
                        VALUES (${newOrderId}, N'${item.ProductName}', ${item.quantity}, ${item.Price})`);
        }

        await transaction.commit();

        const orderDataForKitchen = { id: newOrderId, tableName, items, time: new Date() };
        io.emit('new_order', orderDataForKitchen); 

        res.json({ success: true, orderId: newOrderId });
    } catch (err) {
        console.log(err);
        res.status(500).send("Lỗi");
    }
});

server.listen(5000, () => console.log('Server running on port 5000'));