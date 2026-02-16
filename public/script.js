let timer = 10;
let interval;

function sendOTP() {

  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;

  if (!name || !email) {
    alert("Fill all fields");
    return;
  }

  fetch("/send-otp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ name, email })
  })
  .then(res => res.json())
  .then(data => {

    if (data.success) {

      alert("OTP Sent!");

      document.getElementById("otpBox").style.display = "block";

      startTimer();

    } else {
      alert("Error sending OTP");
    }

  });

}



function verifyOTP() {

  const otp = document.getElementById("otp").value;

  fetch("/verify-otp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ otp })
  })
  .then(res => res.json())
  .then(data => {

    if (data.success) {

      alert("OTP Verified ");

      
  // Save JWT Token
  localStorage.setItem("token", data.token);

      // Next Page 
      window.location.href = "task.html";

    } else {

      alert("Wrong OTP ");

    }

  });

}


// for timer
function startTimer() {

  timer = 10;

  document.getElementById("resendBtn").disabled = true;

  interval = setInterval(() => {

    document.getElementById("timer").innerText =
      "Resend OTP in " + timer + " sec";

    timer--;

    if (timer < 0) {

      clearInterval(interval);

      document.getElementById("timer").innerText = "";

      document.getElementById("resendBtn").disabled = false;

    }

  }, 1000);

}


// resend otp
function resendOTP() {
  sendOTP();
}
