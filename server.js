const express = require("express");
const bodyParser = require("body-parser");
const nodemailer = require("nodemailer");
const path = require("path");

const app = express();
const PORT = 3000;


app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname)));

app.get("/contactus.html", (req, res) => {
  res.sendFile(path.join(__dirname, "contactus.html"));
});

app.post("/send-email", async (req, res) => {
  const { name, email, reason } = req.body;


  let transporter = nodemailer.createTransport({
    service: "Gmail", 
    auth: {
      user: "weatherfouru@gmail.com",
      pass: "rzog osed qzgb eipu", 
    },
  });

  let mailOptions = {
    from: email,
    to: "weatherfouru@gmail.com", 
    subject: `Enquiry from ${name}`,
    text: `Name: ${name}\nEmail: ${email}\nMessage: ${reason}`,
  };

  try {
    await transporter.sendMail(mailOptions);
    res.send("Thank you! Your enquiry has been sent.");
  } catch (error) {
    console.error(error);
    res.status(500).send("Oops! Something went wrong. Please try again later.");
  }
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
