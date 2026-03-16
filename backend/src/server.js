import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import { connectDb } from './libs/connectDb.js'
import categoryRouter from './routes/categoryRoutes.js'
import productRouter from './routes/productRoutes.js'
import voucherRouter from './routes/voucherRoutes.js'
import reviewRouter from './routes/reviewRoutes.js'
import orderRouter from './routes/orderRoutes.js'
import userRouter from './routes/userRoutes.js'
import notificationRouter from './routes/notificationRoutes.js'
import uploadRouter from './routes/uploadRoutes.js'

dotenv.config()
const app = express()
const PORT = process.env.PORT || 5001

// Middleware
app.use(cors({
    origin: [
        'http://127.0.0.1:5500',
        'http://localhost:5500',
        'http://127.0.0.1:5501',
        'http://localhost:5501',
        'http://127.0.0.1:5502',
        'http://localhost:5502',
        // Add Vercel domains (update after deployment)
        // 'https://160store.vercel.app',
        // 'https://160store-*.vercel.app'
    ],
    optionsSuccessStatus: 200,
    credentials: true
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))


app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
});

// Routes
app.use('/api/upload', uploadRouter)
app.use('/api/category', categoryRouter)
app.use('/api/product', productRouter)
app.use('/api/voucher', voucherRouter)
app.use('/api/user', userRouter)
app.use('/api/review', reviewRouter)
app.use('/api/order', orderRouter)
app.use('/api/notifications', notificationRouter)

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Server is running' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        message: err.message || 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err : {}
    });
});

// Export for Vercel
export default app;

// Only listen when not in production (Vercel handles this)
if (process.env.NODE_ENV !== 'production') {
    connectDb().then(() => {
        app.listen(PORT, () => {
            console.log(`Server is running on localhost:${PORT}`);
        })
    }).catch((error) => {
        console.error('Failed to connect to database:', error);
        process.exit(1);
    });
} else {
    // Vercel will automatically connect
    connectDb().catch((error) => {
        console.error('Failed to connect to database:', error);
    });
}