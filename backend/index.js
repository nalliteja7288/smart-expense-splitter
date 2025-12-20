import express from "express"
import dotenv from "dotenv"
import mongoose from "mongoose"
import cors from "cors"
import errorHandler from "./middleware/error.middleware.js"
import authRoute from "./route/auth.route.js"
import groupRoute from "./route/group.route.js"
import expenseRoute from "./route/expense.route.js"

const app = express()
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
)
app.use(express.json())

dotenv.config()
const PORT = process.env.PORT || 4000
const DbURI = process.env.MongoDbURI


//connect to MongoDb
try {
  await mongoose.connect(DbURI)
  console.log("Connected to DB");
} catch (error) {
  console.log("Error:", error)
}


//routes
app.use("/auth", authRoute)
app.use("/groups", groupRoute)
app.use("/expenses", expenseRoute)

app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`Server is listening on port http://localhost:${PORT}`)
})