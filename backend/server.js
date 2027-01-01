import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { connectDB } from './config/db.js';
import { initUserTable } from './models/userModel.js';
import { initDepartmentTable } from './models/departmentModel.js';
import { initVendorTable } from './models/vendorModel.js';
import { initRequestTables } from './models/requestModel.js';
import { initAdminTables } from './models/adminModel.js';
import { initApprovalTable } from './models/approvalModel.js';
import { initPurchaseOrderTables } from './models/purchaseOrderModel.js';
import { initDeliveryTable } from './models/deliveryModel.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import departmentRoutes from './routes/departmentRoutes.js';
import vendorRoutes from './routes/vendorRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import requestRoutes from './routes/requestRoutes.js';
import approvalRoutes from './routes/approvalRoutes.js';
import purchaseOrderRoutes from './routes/purchaseOrderRoutes.js';
import deliveryRoutes from './routes/deliveryRoutes.js';
import reportRoutes from './routes/reportRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

let initPromise = null;

const ensureInitialized = async () => {
  if (!initPromise) {
    initPromise = (async () => {
      await connectDB();
      await initUserTable();
      await initDepartmentTable();
      await initVendorTable();
      await initRequestTables();
      await initAdminTables();
      await initApprovalTable();
      await initPurchaseOrderTables();
      await initDeliveryTable();
    })().catch((error) => {
      initPromise = null;
      throw error;
    });
  }

  return initPromise;
};

app.use(
  cors({
    origin: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '3mb' }));

app.get('/', (req, res) => {
  res.send('Vendor Management Backend is Running!');
});

app.use('/api', async (req, res, next) => {
  try {
    await ensureInitialized();
    return next();
  } catch (error) {
    console.error('Database initialization error:', error);
    return res
      .status(500)
      .json({ message: 'Database connection failed. Please try again.' });
  }
});

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/approvals', approvalRoutes);
app.use('/api/purchase-orders', purchaseOrderRoutes);
app.use('/api/deliveries', deliveryRoutes);
app.use('/api/reports', reportRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
});

const startServer = async () => {
  try {
    await ensureInitialized();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

if (!process.env.VERCEL) {
  startServer();
}

export default app;
