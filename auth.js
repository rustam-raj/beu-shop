import {
  db,
  auth,
  doc,
  setDoc,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "./firebase-config.js";

let isRegisterMode = false;

const authForm = document.getElementById("authForm");
const authTitle = document.getElementById("authTitle");
const authSubmitBtn = document.getElementById("authSubmitBtn");
const authSwitchText = document.getElementById("authSwitchText");
const toggleAuthMode = document.getElementById("toggleAuthMode");
const authError = document.getElementById("authError");
const openAuthBtn = document.getElementById("openAuthBtn");
const nameGroup = document.getElementById("nameGroup");
const studentNameInput = document.getElementById("studentName");

function regToEmail(regNo) {
  return `${regNo}@beushop.in`;
}

function showError(message) {
  if (!authError) return;
  authError.textContent = message;
  authError.classList.remove("hidden");
}

function clearError() {
  if (!authError) return;
  authError.textContent = "";
  authError.classList.add("hidden");
}

// Login <-> Register switch
if (toggleAuthMode) {
  toggleAuthMode.addEventListener("click", () => {
    isRegisterMode = !isRegisterMode;
    clearError();

    if (nameGroup) nameGroup.classList.toggle("hidden", !isRegisterMode);
    if (studentNameInput) studentNameInput.required = isRegisterMode;

    if (authTitle) authTitle.textContent = isRegisterMode ? "Create Account" : "Student Login";
    if (authSubmitBtn) authSubmitBtn.textContent = isRegisterMode ? "Register" : "Login";
    if (authSwitchText) authSwitchText.textContent = isRegisterMode ? "Already registered?" : "New student?";
    toggleAuthMode.textContent = isRegisterMode ? "Login" : "Create account";
  });
}

// Form submit (login.html)
if (authForm) {
  authForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearError();

    const regNumber = document.getElementById("regNumber").value.trim();
    const password = document.getElementById("authPassword").value;
    const studentName = studentNameInput ? studentNameInput.value.trim() : "";

    if (isRegisterMode && studentName.length < 2) {
      showError("Apna poora naam dalein.");
      return;
    }

    if (!/^[0-9]{11}$/.test(regNumber)) {
      showError("Valid 11-digit BEU registration number dalein.");
      return;
    }

    const email = regToEmail(regNumber);
    authSubmitBtn.disabled = true;
    authSubmitBtn.textContent = isRegisterMode ? "Creating account..." : "Logging in...";

    try {
      if (isRegisterMode) {
        const userCred = await createUserWithEmailAndPassword(auth, email, password);
        await setDoc(doc(db, "users", userCred.user.uid), {
          name: studentName,
          regNumber: regNumber,
          email: email,
          createdAt: new Date().toISOString()
        });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      window.location.href = "index.html";
    } catch (error) {
      if (error.code === "auth/invalid-credential" || error.code === "auth/wrong-password") {
        showError("Registration number ya password galat hai.");
      } else if (error.code === "auth/email-already-in-use") {
        showError("Yeh registration number already registered hai.");
      } else {
        showError("Error: " + error.message);
      }
    } finally {
      authSubmitBtn.disabled = false;
      authSubmitBtn.textContent = isRegisterMode ? "Register" : "Login";
    }
  });
}

// Navbar button status (index.html)
if (openAuthBtn) {
  onAuthStateChanged(auth, (user) => {
    if (user) {
      const regNo = user.email ? user.email.split("@")[0] : "Student";
      openAuthBtn.textContent = `Logout (${regNo.slice(-4)})`;
      openAuthBtn.onclick = async () => {
        await signOut(auth);
      };
    } else {
      openAuthBtn.textContent = "Login";
      openAuthBtn.onclick = () => {
        window.location.href = "login.html";
      };
    }
  });
}