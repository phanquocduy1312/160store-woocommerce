import mongoose from "mongoose"

export const connectDb = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URL)
        console.log('liên kết tới CSDL thành công');
    } catch (error) {
        console.error('lỗi khi kết CSDL:', error)
        process.exit(1)
    }

}