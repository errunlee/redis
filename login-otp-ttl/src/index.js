import express from "express"
import Redis from "ioredis"
import { otpKey } from "./constants.js";


const app = express();
app.use(express.json())


const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379")

app.post("/get-otp", async (req, res) => {
    const { mobileNo } = req.body
    const otp = Math.ceil(100000 + Math.random() * 900000).toString()

    await redis.set(otpKey(mobileNo), otp, "EX", 60) //expire in 60sec

    res.json({ message: "OTP sent,", otp })// will add mail service later
})

app.post("/verify-otp", async (req, res) => {
    const { mobileNo, otp } = req.body

    const savedOtp = await redis.get(otpKey(mobileNo))

    console.log(savedOtp)

    if (!savedOtp) res.json({ message: "The OTP has expired" })

    if (savedOtp === otp) res.json({ message: "OTP verified successfully" })

    res.json({ message: "The OTP is not valid." })
})

app.listen(3000, () => {
    console.log("listening")
})
