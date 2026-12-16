// Handles Sign in and Sign up for Project Manager and Team Members.
import { registerAccountRole, session } from "../app";
import { el } from "./dom";
import { notifyBoardChange } from "./events";
import { showResult } from "./messages";

interface Account {
  id: string;
  username: string;
  password: string;
  roleName: string;
  isManager: boolean;
}

const DEFAULT_ACCOUNTS: Account[] = [
  { id: "PM", username: "manager", password: "1234", roleName: "Project Manager", isManager: true },
  { id: "M1", username: "awa", password: "1234", roleName: "Awa Ndiaye", isManager: false },
  { id: "M2", username: "moussa", password: "1234", roleName: "Moussa Sow", isManager: false },
  { id: "M3", username: "fatou", password: "1234", roleName: "Fatou Diop", isManager: false },
];

const ACCOUNTS_KEY = "kanban-accounts-v1";
const SESSION_KEY = "kanban-logged-in-role";

const loginScreen = document.querySelector<HTMLElement>("#login-screen")!;
const appShell = document.querySelector<HTMLElement>("#app-shell")!;

const tabSignin = document.querySelector<HTMLButtonElement>("#tab-signin")!;
const tabSignup = document.querySelector<HTMLButtonElement>("#tab-signup")!;
const authHeading = document.querySelector<HTMLElement>("#auth-heading")!;
const authSubtitle = document.querySelector<HTMLElement>("#auth-subtitle")!;

const loginForm = document.querySelector<HTMLFormElement>("#login-form")!;
const usernameInput = document.querySelector<HTMLInputElement>("#login-username")!;
const passwordInput = document.querySelector<HTMLInputElement>("#login-password")!;
const loginError = document.querySelector<HTMLParagraphElement>("#login-error")!;
const loginDemo = document.querySelector<HTMLElement>("#login-demo")!;
const accountsList = document.querySelector<HTMLElement>("#login-accounts")!;

const signupForm = document.querySelector<HTMLFormElement>("#signup-form")!;
const signupNameInput = document.querySelector<HTMLInputElement>("#signup-name")!;
const signupUserInput = document.querySelector<HTMLInputElement>("#signup-username")!;
const signupPassInput = document.querySelector<HTMLInputElement>("#signup-password")!;
const signupRoleSelect = document.querySelector<HTMLSelectElement>("#signup-role")!;
const signupError = document.querySelector<HTMLParagraphElement>("#signup-error")!;

const logoutButton = document.querySelector<HTMLButtonElement>("#logout-btn")!;

function loadCustomAccounts(): Account[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (raw === null) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Account[]) : [];
  } catch {
    return [];
  }
}

function saveCustomAccounts(accounts: Account[]): void {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage errors if blocked.
  }
}

function getAllAccounts(): Account[] {
  return [...DEFAULT_ACCOUNTS, ...loadCustomAccounts()];
}

function renderDemoAccounts(): void {
  accountsList.replaceChildren();
  for (const account of getAllAccounts()) {
    const btn = el("button", "account-chip", `${account.roleName} (${account.username})`);
    btn.type = "button";
    btn.addEventListener("click", () => {
      usernameInput.value = account.username;
      passwordInput.value = account.password;
      loginError.textContent = "";
    });
    accountsList.append(btn);
  }
}

function switchTab(mode: "signin" | "signup"): void {
  const isSignin = mode === "signin";
  tabSignin.className = isSignin ? "login-tab active" : "login-tab";
  tabSignup.className = isSignin ? "login-tab" : "login-tab active";
  tabSignin.setAttribute("aria-selected", String(isSignin));
  tabSignup.setAttribute("aria-selected", String(!isSignin));

  loginForm.hidden = !isSignin;
  loginDemo.hidden = !isSignin;
  signupForm.hidden = isSignin;

  authHeading.textContent = isSignin ? "Sign in" : "Create account";
  authSubtitle.textContent = isSignin
    ? "Kanban Board — Sign in as Project Manager or Team Member"
    : "Sign up to join the board as a Team Member or Project Manager";

  loginError.textContent = "";
  signupError.textContent = "";
  if (isSignin) {
    renderDemoAccounts();
    usernameInput.focus();
  } else {
    signupNameInput.focus();
  }
}

function openApp(roleName: string, message: string): void {
  if (!session.switchTo(roleName)) {
    return;
  }
  try {
    sessionStorage.setItem(SESSION_KEY, roleName);
  } catch {
    // Ignore storage errors if blocked.
  }
  loginError.textContent = "";
  signupError.textContent = "";
  loginScreen.hidden = true;
  appShell.hidden = false;
  showResult({ ok: true, message });
  notifyBoardChange();
}

function showLogin(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors if blocked.
  }
  passwordInput.value = "";
  signupPassInput.value = "";
  appShell.hidden = true;
  loginScreen.hidden = false;
  switchTab("signin");
}

tabSignin.addEventListener("click", () => switchTab("signin"));
tabSignup.addEventListener("click", () => switchTab("signup"));

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const enteredUser = usernameInput.value.trim().toLowerCase();
  const enteredPass = passwordInput.value;

  if (enteredUser === "" || enteredPass === "") {
    loginError.textContent = "Please enter your username and password.";
    return;
  }

  const match = getAllAccounts().find(
    (account) =>
      (account.username.toLowerCase() === enteredUser || account.roleName.toLowerCase() === enteredUser) &&
      account.password === enteredPass,
  );

  if (match === undefined) {
    loginError.textContent = "Invalid username or password.";
    return;
  }

  openApp(match.roleName, `Signed in as ${match.roleName}`);
});

signupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const fullName = signupNameInput.value.trim();
  const username = signupUserInput.value.trim().toLowerCase();
  const password = signupPassInput.value;
  const isManager = signupRoleSelect.value === "manager";

  if (fullName === "" || username === "" || password === "") {
    signupError.textContent = "Please fill in all fields.";
    return;
  }
  if (password.length < 4) {
    signupError.textContent = "Password must be at least 4 characters.";
    return;
  }

  const existing = getAllAccounts();
  if (existing.some((account) => account.username.toLowerCase() === username)) {
    signupError.textContent = `Username "${username}" is already taken.`;
    return;
  }
  if (existing.some((account) => account.roleName.toLowerCase() === fullName.toLowerCase())) {
    signupError.textContent = `An actor named "${fullName}" already exists.`;
    return;
  }

  const customAccounts = loadCustomAccounts();
  const newId = `M${Date.now()}`;
  const newAccount: Account = {
    id: newId,
    username,
    password,
    roleName: fullName,
    isManager,
  };
  customAccounts.push(newAccount);
  saveCustomAccounts(customAccounts);
  registerAccountRole(newId, fullName, isManager);

  signupNameInput.value = "";
  signupUserInput.value = "";
  signupPassInput.value = "";
  openApp(fullName, `Account created — signed in as ${fullName}`);
});

logoutButton.addEventListener("click", showLogin);
renderDemoAccounts();

// Restore session on reload if already signed in during this browser session.
let savedRole: string | null = null;
try {
  savedRole = sessionStorage.getItem(SESSION_KEY);
} catch {
  savedRole = null;
}

if (savedRole !== null && session.switchTo(savedRole)) {
  openApp(savedRole, `Signed in as ${savedRole}`);
} else {
  loginScreen.hidden = false;
  appShell.hidden = true;
}
