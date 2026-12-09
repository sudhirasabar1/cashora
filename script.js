
const CASHORA_SUPABASE_URL = "https://gbvnqajpcvzinseeeatu.supabase.co";
const CASHORA_SUPABASE_KEY = "sb_publishable_u8CShDCWLKFW37yCcSyuyg_x2XAxnQc";

const cashoraSupabase = window.supabase.createClient(
  CASHORA_SUPABASE_URL,
  CASHORA_SUPABASE_KEY
);


// CASHORA AUTH PAGE

let authMode = "login";

function showLogin() {
  authMode = "login";
  updateAuthPage();
  document.getElementById("authOverlay").classList.add("active");
}

function showSignup() {
  authMode = "signup";
  updateAuthPage();
  document.getElementById("authOverlay").classList.add("active");
}

function closeAuth() {
  document.getElementById("authOverlay").classList.remove("active");
}

function switchAuth() {
  authMode = authMode === "login" ? "signup" : "login";
  updateAuthPage();
}

function updateAuthPage() {
  const signup = authMode === "signup";

  document.getElementById("authTitle").textContent =
    signup ? "Create Account" : "Welcome Back";

  document.getElementById("authSubtitle").textContent =
    signup ? "Join Cashora and start earning" : "Login to your Cashora account";

  document.getElementById("nameField").style.display =
    signup ? "block" : "none";

  document.getElementById("authName").required = signup;

  document.getElementById("authSubmit").textContent =
    signup ? "Create Account" : "Login";

  document.getElementById("authSwitchText").textContent =
    signup ? "Already have an account?" : "Don't have an account?";

  document.getElementById("authSwitchBtn").textContent =
    signup ? "Login" : "Sign Up";

  document.getElementById("authMessage").textContent = "";
}

document.getElementById("authForm").addEventListener("submit", async function (event) {
  event.preventDefault();

  const name = document.getElementById("authName").value.trim();
  const email = document.getElementById("authEmail").value.trim();
  const password = document.getElementById("authPassword").value;
  const message = document.getElementById("authMessage");
  const submitButton = document.getElementById("authSubmit");

  message.textContent = "";
  submitButton.disabled = true;
  submitButton.textContent = "Please wait...";

  try {
    if (authMode === "signup") {
      const { data, error } = await cashoraSupabase.auth.signUp({
        email: email,
        password: password,
        options: {
          data: {
            full_name: name
          }
        }
      });

      if (error) throw error;

      message.style.color = "#059669";
      message.textContent =
        "Account created! Check your email if confirmation is required.";

      if (data.session) {
        closeAuth();
        if (typeof updateAuthUI === "function") {
          updateAuthUI(data.user);
        }
      }

    } else {
      const { data, error } = await cashoraSupabase.auth.signInWithPassword({
        email: email,
        password: password
      });

      if (error) throw error;

      closeAuth();

      if (typeof updateAuthUI === "function") {
        updateAuthUI(data.user);
      }

      if (typeof updateDashboard === "function") {
        updateDashboard();
      }
    }

  } catch (error) {
    message.style.color = "#dc2626";
    message.textContent = error.message;
  }

  submitButton.disabled = false;
  submitButton.textContent =
    authMode === "signup" ? "Create Account" : "Login";
});

async function showLogin() {
  const email = prompt("Enter your email:");
  if (!email) return;

  const password = prompt("Enter your password:");
  if (!password) return;

  const { data, error } = await cashoraSupabase.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    alert(error.message);
    return;
  }

  alert("Login successful! Welcome to Cashora.");
  updateAuthUI(data.user);
}

async function showSignup() {
  const email = prompt("Enter your email:");
  if (!email) return;

  const password = prompt("Create a password (minimum 6 characters):");
  if (!password) return;

  const { data, error } = await cashoraSupabase.auth.signUp({
    email,
    password
  });

  if (error) {
    alert(error.message);
    return;
  }

  alert("Signup successful! Check your email if confirmation is required.");
  if (data.user && data.session) {
    updateAuthUI(data.user);
  }
}

async function logoutCashora() {
  const { error } = await cashoraSupabase.auth.signOut();

  if (error) {
    alert(error.message);
    return;
  }

  alert("Logged out successfully.");
  location.reload();
}

function updateAuthUI(user) {
  const button = document.querySelector(".login-btn");

  if (button && user) {
    button.textContent = "Logout";
    button.onclick = logoutCashora;
  }
}

// Restore login state when website opens
cashoraSupabase.auth.getSession().then(({ data }) => {
  if (data.session) {
    updateAuthUI(data.session.user);
  }
});


function referFriend() {
  const referralLink = window.location.origin + "?ref=CASHORA";
  navigator.clipboard.writeText(referralLink)
    .then(() => alert("Demo referral link copied!"))
    .catch(() => alert(referralLink));
}

function withdraw() {
  alert(
    "This is a demo wallet. Real withdrawals will be available after backend integration."
  );
}

updateDashboard();

// CASHORA: Load available tasks from Supabase
async function loadTasks() {
  const taskContainer = document.getElementById("tasksContainer");

  if (!taskContainer) {
    console.error("tasksContainer not found in HTML");
    return;
  }

  taskContainer.innerHTML = "<p>Loading tasks...</p>";

  const { data, error } = await cashoraSupabase
    .from("tasks")
    .select("*")
    .eq("is_active", true);

  if (error) {
    console.error("Error loading tasks:", error.message);
    taskContainer.innerHTML = "<p>Tasks load nahi ho paaye.</p>";
    return;
  }

  if (!data || data.length === 0) {
    taskContainer.innerHTML = "<p>Abhi koi task available nahi hai.</p>";
    return;
  }

  taskContainer.innerHTML = "";

  data.forEach((task) => {
    const card = document.createElement("div");
    card.className = "task-card";

    const title = document.createElement("h3");
    title.textContent = task.title || "Cashora Task";

    const description = document.createElement("p");
    description.textContent = task.description || "Complete this task.";

    const reward = document.createElement("p");
    reward.textContent = `Reward: ${task.reward_points || 0} points`;

    card.appendChild(title);
    card.appendChild(description);
    card.appendChild(reward);

    taskContainer.appendChild(card);
  });
}

// Load tasks when page opens
document.addEventListener("DOMContentLoaded", loadTasks);
