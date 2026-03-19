const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');


// Generar JWT Token
const generateToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

//@desc    Register a new user
//route   POST /api/auth/register
//@access  Public
const registerUser = async (req, res) => {
    try{
        const { name, email, password, profileImageUrl, adminInviteToken } =
         req.body; 

         //Validar si el usuario ya existe
            const userExists = await User.findOne({email});
            if(userExists) {
                return res.status(400).json({message: "El usuario ya existe"});
            }
            //Determinar rol de admlinistrador si es correcto el token 
            let role = "member";
            if(
                adminInviteToken &&
                adminInviteToken ==process.env.ADMIN_INVITE_TOKEN
            ){
                role = "admin";
            }
            
            //Hashear la contraseña
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            //Crear usuario
            const user = await User.create({
                name,
                email,
                password: hashedPassword,
                profileImageUrl,
                role
            });

            //Retornar info de usuario con JWT

            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,  
                role: user.role,
                profileImageUrl: user.profileImageUrl,
                token: generateToken(user._id),
            });
    } catch (error) {
        res.status(500).json({message: "Error en el servidor", error: error.message});
    }
};

//@desc    Login user
//@route   POST /api/auth/login
//@access  Public
const loginUser = async (req, res) => {
    try{
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if(!user) {
            return res.status(400).json({message: "El usuario ya existe" });
        }

 // Comparar contraseñas
        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch) {
            return res.status(401).json({message: "Correo o contraseña inválidos"});
        }

        //Retornar info de usuario con JWT
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,  
            role: user.role,
            profileImageUrl: user.profileImageUrl,
            token: generateToken(user._id),
        });
    } catch (error) {
        res.status(500).json({message: "Error en el servidor", error: error.message});
    }
};

//@desc    Get user profile
//@route   GET /api/auth/profile
//@access  Private (Requiere JWT)
const getUserProfile = async (req, res) => {
    try{
        const user = await User.findById(req.user._id).select("-password");
        if(!user) {
            return res.status(404).json({message: "Usuario no encontrado"});
        }
        res.json(user); 
    } catch (error) {
        res.status(500).json({message: "Error en el servidor", error: error.message});
    }
};

//@desc Update user profile 
//@route PUT /api/auth/profile
//@access Private (Requiere JWT)
const updateUserProfile = async (req, res) => {
    try{
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: "Usuario no encontrado" });
        }   

        user.name = req.body.name || user.name;
        user.email = req.body.email || user.email;

        if (req.body.password) {
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(req.body.password, salt);
        }

        const updatedUser = await user.save();

        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            token: generateToken(updatedUser._id),
        });
    } catch (error) {
        res.status(500).json({message: "Error en el servidor", error: error.message});
    }
};

try{
} catch (error) {
    res.status(500).json({message: "Error en el servidor", error: error.message});
}

module.exports = { registerUser, loginUser, getUserProfile, updateUserProfile };