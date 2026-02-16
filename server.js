const express = require("express");
const nodemailer = require("nodemailer");
const bodyParser = require("body-parser");
const path = require("path");
const multer = require("multer");
const jwt = require("jsonwebtoken");


const JWT_SECRET = "mysecretkey222";




 const app = express();
const PORT = 3000;

app.use(bodyParser.json());
app.use(express.static("public"));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

let savedOTP = "";
let savedEmail = "";

// Email Config 
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "mayankpatwal04@gmail.com",      // <-- my EMAIL
    pass: "lucmfqehtrczqvba"          // <-- APP PASSWORD
  }
});

/* Generate OTP */
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000);
}

/* Send OTP */
app.post("/send-otp", (req, res) => {

  const { name, email } = req.body;

  const otp = generateOTP();

  savedOTP = otp;
  savedEmail = email;

  const mailOptions = {
    from: "mayankpatwal04@gmail.com",
    to: email,
    subject: "Your OTP Verification",
    text: `Hello ${name}, Your OTP is: ${otp}`
  };

  transporter.sendMail(mailOptions, (err) => {

    if (err) {
      console.log(err);
      res.json({ success: false });
    } else {
      res.json({ success: true });
    }

  });
});


/* Verify OTP */
app.post("/verify-otp", (req, res) => {

  const { otp } = req.body;

  if (otp == savedOTP) {

    // Create JWT Token
    const token = jwt.sign(
      { email: savedEmail },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({
      success: true,
      token: token
    });

  } else {

    res.json({ success: false });

  }

});

/* Multer Storage */
const storage = multer.diskStorage({

  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },

  filename: (req, file, cb) => {

    const uniqueName =
      Date.now() + "-" + Math.round(Math.random() * 1000) +
      path.extname(file.originalname);

    cb(null, uniqueName);
  }

});

const upload = multer({ storage });


function verifyToken(req, res, next) {

  const authHeader = req.headers["authorization"];

  if (!authHeader) {
    return res.status(401).json({ message: "No token" });
  }

  const token = authHeader.split(" ")[1];

  jwt.verify(token, JWT_SECRET, (err, data) => {

    if (err) {
      return res.status(403).json({ message: "Invalid token" });
    }

    req.user = data;
    next();

  });

}



/* Upload Image API */
app.post("/upload-image",   verifyToken, upload.single("image"), (req, res) => {

  if (!req.file) {
    return res.json({ success: false });
  }

  res.json({
    success: true,
    filename: req.file.filename
  });

});



app.listen(PORT, () => {
  console.log("Server running on http://localhost:3000");
});
