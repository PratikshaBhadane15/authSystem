const authService = require('../services/authService');


exports.signup = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    const user = await authService.signup(email, password);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: user,
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: error.message || 'Error signing up',
    });
  }
};
exports.login = async (req, res) => {
    try{
       const {email , password} = req.body;
       const result = await authService.login(email, password);
       res.status(200).json(result);
    }catch(error){
        res.status(500).json({ message: error.message });
    }
}

