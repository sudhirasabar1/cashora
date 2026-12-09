
const CASHORA_SUPABASE_URL = "https://gbvnqajpcvzinseeeatu.supabase.co";
const CASHORA_SUPABASE_KEY = "sb_publishable_u8CShDCWLKFW37yCcSyuyg_x2XAxnQc";

const cashoraSupabase = window.supabase.createClient(
  CASHORA_SUPABASE_URL,
  CASHORA_SUPABASE_KEY
);


async function updateDashboard() {
  const {
    data: { user }
  } = await cashoraSupabase.auth.getUser();

  if (!user) return;

  const { data: transactions, error } =
    await cashoraSupabase
      .from("wallet_transactions")
      .select("amount_points")
      .eq("user_id", user.id);

  if (error) {
    console.error(error);
    return;
  }

  const totalPoints = (transactions || []).reduce(
    (sum, item) => sum + item.amount_points,
    0
  );

  document.getElementById("points").textContent =
    totalPoints;

  document.getElementById("balance").textContent =
    (totalPoints / 100).toFixed(2);

  const { count } = await cashoraSupabase
    .from("user_tasks")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("status", "approved");

  document.getElementById("completed").textContent =
    count || 0;
}

async function claimDaily() {
  const {
    data: { user }
  } = await cashoraSupabase.auth.getUser();

  if (!user) {
    alert("Please login to claim your daily reward.");
    return;
  }

  const { data, error } = await cashoraSupabase.rpc(
    "claim_daily_reward"
  );

  if (error) {
    alert(error.message);
    return;
  }

  if (!data.success) {
    alert(data.message);
    return;
  }

  alert("Congratulations! 10 points added to your wallet.");
  updateDashboard();
}


  points += 10;
  completed++;
  dailyClaimed = true;

  document.getElementById("dailyBtn").textContent = "Claimed";
  updateDashboard();

  alert("Demo reward: 10 points added!");
}

function completeTask(button, reward) {
  if (button.dataset.done === "true") {
    alert("This demo task is already completed.");
    return;
  }

  points += reward;
  completed++;

  button.dataset.done = "true";
  button.textContent = "Completed";
  button.disabled = true;

  updateDashboard();
  alert("Demo task completed! " + reward + " points added.");
}

function goToTasks() {
  document.getElementById("tasks").scrollIntoView({
    behavior: "smooth"
  });
}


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
