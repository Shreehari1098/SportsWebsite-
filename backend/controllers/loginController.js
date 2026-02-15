const {User} =require("../config/database.js");
const bcrypt=require("bcryptjs")
const jwt = require("jsonwebtoken")


//@desc login
//@route get api/login
//@access public 

const login = async (req, res) => {
    const { userId, password } = req.body;

    try {
        const result = await User.findOne({ where: { user_id: userId } });

        if (!result) {
            return res.status(404).json({ message: "User not found" });
        }

        const passwordMatch = await bcrypt.compare(password, result.password);
        if (!passwordMatch) {
            return res.status(401).json({ message: "Password incorrect" });
        }

        // ✅ Generate JWT Token
        const payload = { userId: result.user_id, email: result.email, role: result.role };
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1h" });

        console.log("Generated Token:", token);

        // ✅ Decode and check values
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log("Decoded Token:", decoded);
        console.log("User ID from Token:", decoded.userId); // ✅ Now it works

        res.status(200).json({ message: "Login successful", token });

    } catch (error) {
        console.error("❌ Error during login:", error);
        res.status(500).json({ message: "Error during login", error });
    }
};

//@desc signup
//@route post api/login
//@access public 

const signup=async (req,res)=>{

    
    try {
        const { name, email, password } = req.body;

        const nameRegex = /^[A-Za-z\s]+$/;
        if (!name || !name.trim()) {
            return res.status(400).json({ message: "Name is required" });
        }
        if (!name.match(/^[A-Za-z\s]+$/)) {
            return res.status(400).json({ message: "Name can only contain letters and spaces" });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s]+$/;
        if (!email || !email.match(emailRegex)) {
            return res.status(400).json({ message: "Invalid email format" });
        }

        if (!password || password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters long" });
        }
      
        const existingUser = await User.findOne({ where: { email } });

        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
        name,
        email,
        password:hashedPassword

            });

         res.status(201).json({ message: "User registered successfully" });
  } catch (error) 
  {
    console.error("Error during signup:", error);
    res.status(500).json({ message: "Error during signup:",error });
  }


}

module.exports={signup,login};