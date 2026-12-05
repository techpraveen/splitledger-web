const NODES = {
  frontend: {
    badge: "React 19 + Vite TypeScript",
    badgeClass: "emerald",
    title: "splitledger-web (Frontend SPA)",
    subtitle: "Responsive Web & Mobile PWA UI with Zero-Storage Client Image Compression",
    components: [
      "<code>AuthScreen.tsx</code>: Login, Signup with 2-min (120s) live OTP countdown, Forgot Password OTP flow, and Google Identity Services Sign-In.",
      "<code>App.tsx</code>: Global session hydration, 5-minute inactivity auto-logout timer (placed above auth guard to obey React Rules of Hooks), group workspace switcher, expense split composer, and header avatar.",
      "<code>ProfileView.tsx</code>: Read-only profile card + Edit Profile mode with offscreen HTML5 <code>&lt;canvas&gt;</code> 256×256 JPEG avatar compressor (~25 KB) and 2-min password reset OTP.",
      "<code>SimplifiedDebtGraph.tsx</code>: Interactive SVG circular force/ring layout rendering member profile photos via top-level <code>&lt;clipPath&gt;</code>, minimum-transfer arrows, one-tap UPI Pay, and WhatsApp reminder share.",
      "<code>UpiSettlementModal.tsx</code> &amp; <code>SettingsSupportView.tsx</code>: Deep-link <code>upi://pay</code> QR launcher, 12-digit UTR input, and 3-category support mailer."
    ],
    endpoints: [
      "<code>POST /api/v1/auth/register/init</code> &amp; <code>/register/verify</code>",
      "<code>POST /api/v1/auth/login</code> &amp; <code>POST /api/v1/auth/google</code>",
      "<code>GET /api/v1/users/me</code> &amp; <code>PATCH /api/v1/users/me</code> (with <code>avatarUrl</code>)",
      "<code>GET /api/v1/groups</code>, <code>POST /api/v1/expenses</code>, <code>POST /api/v1/settlements</code>"
    ]
  },
  gateway: {
    badge: "Spring Cloud Gateway / Edge",
    badgeClass: "sky",
    title: "API Gateway",
    subtitle: "Unified Ingress, CORS Enforcement & Stateless RS256 Bearer Verification",
    components: [
      "Routes <code>/api/v1/auth/**</code>, <code>/api/v1/users/**</code>, and <code>/api/v1/groups/**</code> to <code>auth-user-service</code>.",
      "Routes <code>/api/v1/expenses/**</code> and <code>/api/v1/balances/**</code> to <code>expense-ledger-service</code>.",
      "Routes <code>/api/v1/settlements/**</code> to <code>settlement-wallet-service</code>.",
      "Validates RS256 JWT signatures using the public key and forwards trusted user claims downstream."
    ],
    endpoints: [
      "<code>Authorization: Bearer &lt;RS256_JWT&gt;</code>",
      "<code>X-Forwarded-For</code> &amp; CORS preflight handling for LAN/HTTPS origins"
    ]
  },
  auth: {
    badge: "Spring Boot 4 • Java 21",
    badgeClass: "violet",
    title: "auth-user-service",
    subtitle: "Identity Provider, Redis OTP Engine, Google OAuth2 Verifier, Profiles & Groups",
    components: [
      "<code>AuthService.java</code>: 6-digit SecureRandom OTP generation, Redis 2-min TTL storage, BCrypt password hashing, and <code>GoogleIdTokenVerifier</code> (extracting <code>email</code>, <code>name</code>, and <code>picture</code>).",
      "<code>JwtService.java</code>: Asymmetric RS256 private-key signing with <code>sub</code>, <code>email</code>, and configurable <code>Asia/Kolkata</code> timestamps.",
      "<code>UserGroupService.java</code>: Profile updates (<code>fullName</code>, <code>upiId</code>, <code>avatarUrl</code>), 6-char invite code group creation/joining, and <code>MemberDetail</code> DTOs carrying <code>avatarUrl</code>.",
      "<code>OtpMailService.java</code>: Dispatches 2-minute signup and password-reset OTP emails via Gmail SMTP."
    ],
    endpoints: [
      "<code>POST /api/v1/auth/register/init</code> → returns <code>{ message, expiresInSeconds: 120 }</code>",
      "<code>POST /api/v1/auth/google</code> → verifies Google ID token &amp; auto-provisions user + avatar",
      "<code>PATCH /api/v1/users/me</code> → persists <code>MEDIUMTEXT</code> compressed avatar &amp; UPI ID"
    ]
  },
  expense: {
    badge: "Ledger & Graph Engine",
    badgeClass: "amber",
    title: "expense-ledger-service",
    subtitle: "Multi-Mode Split Calculator & Min-Cash-Flow Debt Simplification",
    components: [
      "Supports <code>EQUAL</code>, <code>EXACT</code>, <code>PERCENTAGE</code>, and <code>SHARES</code> split strategies using <code>BigDecimal</code> (<code>HALF_UP</code>) paise-accurate rounding.",
      "Computes real-time per-member net balances (<code>toReceive</code>, <code>toPay</code>, <code>netBalance</code>).",
      "Runs a greedy min-cash-flow simplification algorithm to minimize the number of UPI transfers needed to settle a group.",
      "Publishes <code>ExpenseCreatedEvent</code> to Kafka for asynchronous member alerts."
    ],
    endpoints: [
      "<code>POST /api/v1/expenses</code> (validated against group membership)",
      "<code>GET /api/v1/groups/{groupId}/balances</code> &amp; <code>/simplified-debts</code>"
    ]
  },
  settlement: {
    badge: "Zero-Custody UPI",
    badgeClass: "emerald",
    title: "settlement-wallet-service",
    subtitle: "Direct P2P UPI Deep Links, QR Generation & 12-Digit UTR Reconciliation",
    components: [
      "Zero wallet custody: never holds user funds; generates RFC-compliant <code>upi://pay?pa=&lt;upiId&gt;&amp;pn=&lt;name&gt;&amp;am=&lt;amount&gt;&amp;cu=INR</code> URIs.",
      "Records 12-digit UPI UTR reference numbers submitted by the payer.",
      "Enforces idempotency on UTR submissions to prevent duplicate balance deductions.",
      "Publishes <code>SettlementSubmittedEvent</code> and <code>SettlementVerifiedEvent</code> over Kafka."
    ],
    endpoints: [
      "<code>POST /api/v1/settlements</code> (submit UTR)",
      "<code>PATCH /api/v1/settlements/{id}/verify</code> (payee confirmation)"
    ]
  },
  notification: {
    badge: "Kafka Consumer & SMTP",
    badgeClass: "rose",
    title: "notification-analytics-service",
    subtitle: "Event-Driven Email Alerts, In-App Notification Center & Support Desk",
    components: [
      "Consumes strongly typed events from <code>common-events</code> across Kafka topics.",
      "Sends HTML/text UTR confirmation emails via Gmail SMTP when a group member logs a UPI payment.",
      "Stores unread/read in-app notifications per user and routes Support tickets (Complaint, Feedback, Other) to the official SplitLedger inbox."
    ],
    endpoints: [
      "<code>GET /api/v1/notifications</code> &amp; <code>PATCH /api/v1/notifications/read-all</code>",
      "<code>POST /api/v1/support</code>"
    ]
  },
  mysql: {
    badge: "MySQL 8 + Flyway",
    badgeClass: "sky",
    title: "Relational Persistence & Flyway Migrations",
    subtitle: "Schema-Validated JPA Entities with Asia/Kolkata Timezone",
    components: [
      "<code>V1__create_auth_tables.sql</code>: Creates <code>users</code>, <code>expense_groups</code>, and <code>group_members</code> with composite keys and unique constraints on <code>email</code> and <code>invite_code</code>.",
      "<code>V2__add_user_avatar_url.sql</code>: Adds <code>avatar_url MEDIUMTEXT NULL</code> to <code>users</code> for Google photo URLs and 256×256 base64 avatars.",
      "Configured with <code>serverTimezone=Asia/Kolkata</code> and <code>spring.jpa.hibernate.ddl-auto=validate</code>."
    ],
    endpoints: [
      "Port <code>3306</code> / Docker Compose service <code>mysql</code>",
      "Flyway migration history tracked in <code>flyway_schema_history</code>"
    ]
  },
  redis: {
    badge: "Redis 7 In-Memory Store",
    badgeClass: "rose",
    title: "Ephemeral OTP Store, Rate Limiter & Locks",
    subtitle: "Strict 120-Second Expiration & Brute-Force Protection",
    components: [
      "<code>reg:pending:&lt;email&gt;</code> (TTL: <code>120s</code>): Holds hashed signup payload + 6-digit OTP until verified.",
      "<code>pwdreset:pending:&lt;email&gt;</code> (TTL: <code>120s</code>): Holds password-reset OTP.",
      "<code>otp:rate:&lt;email&gt;</code> &amp; <code>pwdreset:rate:&lt;email&gt;</code>: Cooldown guard preventing OTP email flooding.",
      "Tracks failed OTP verification attempts and invalidates OTP immediately upon max retries or success."
    ],
    endpoints: [
      "Port <code>6379</code> / Spring <code>StringRedisTemplate</code>"
    ]
  },
  kafka: {
    badge: "Apache Kafka + common-events",
    badgeClass: "amber",
    title: "Asynchronous Event Backbone",
    subtitle: "Decoupled Inter-Service Messaging via Shared Maven Module",
    components: [
      "<code>common-events</code> Maven artifact defines immutable Java 21 record payloads shared by producers and consumers.",
      "Decouples synchronous HTTP latency (expense creation / UTR logging) from Gmail SMTP delivery."
    ],
    endpoints: [
      "Topics: <code>splitledger.expense.created</code>, <code>splitledger.settlement.utr</code>, <code>splitledger.user.registered</code>"
    ]
  }
};

const SECURITY_ITEMS = [
  {
    badge: "Asymmetric Cryptography",
    badgeClass: "violet",
    title: "RS256 JWT Authentication",
    desc: "Tokens are signed with an RSA private key inside <code>auth-user-service</code> and verified across microservices using the corresponding RSA public key—preventing token forgery even if a downstream service is compromised."
  },
  {
    badge: "OTP Hardening (120s TTL)",
    badgeClass: "rose",
    title: "Redis-Backed 2-Minute OTP & Rate Limiting",
    desc: "Signup and password-reset OTPs live exclusively in Redis with <code>Duration.ofMinutes(2)</code> (120s), paired with per-email rate-limit keys (<code>otp:rate:*</code>), single-use deletion on verification, and synchronized <code>02:00</code> frontend timers."
  },
  {
    badge: "OAuth 2.0 / OIDC",
    badgeClass: "sky",
    title: "Google ID Token Verification",
    desc: "Backend verifies Google Sign-In tokens via <code>GoogleIdTokenVerifier</code> against your Google Client ID, preventing spoofed email claims and automatically importing the verified Google <code>picture</code> URL."
  },
  {
    badge: "Password Security",
    badgeClass: "emerald",
    title: "BCrypt Adaptive Hashing",
    desc: "Plaintext passwords are never stored in MySQL or Redis—even pending registration payloads in Redis store the pre-hashed <code>BCryptPasswordEncoder</code> digest."
  },
  {
    badge: "Authorization & IDOR Defense",
    badgeClass: "amber",
    title: "Strict Group Membership & Role Checks",
    desc: "Every group, balance, expense, and settlement query derives <code>userId</code> from the verified JWT principal (never trusting client-supplied user IDs) and verifies membership in <code>group_members</code>."
  },
  {
    badge: "Client Session & XSS Defense",
    badgeClass: "emerald",
    title: "5-Min Idle Auto-Logout & Strict Image Sanitization",
    desc: "<code>App.tsx</code> monitors pointer/keyboard activity and automatically clears tokens after 5 minutes of inactivity. Profile photos are re-encoded through an HTML5 <code>&lt;canvas&gt;</code> into clean <code>image/jpeg</code> data URLs, stripping arbitrary file payloads."
  }
];

const LLD_BLOCKS = [
  {
    badge: "MySQL Schema (Flyway V1 + V2)",
    badgeClass: "sky",
    title: "users, expense_groups & group_members",
    desc: "Normalized relational schema in auth-user-service with Asia/Kolkata timestamps.",
    code: `CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255),
  upi_id VARCHAR(100),
  avatar_url MEDIUMTEXT NULL, -- Added in V2__add_user_avatar_url.sql
  created_at DATETIME NOT NULL
);

CREATE TABLE expense_groups (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  group_type VARCHAR(30) NOT NULL,
  invite_code VARCHAR(12) NOT NULL UNIQUE,
  created_by VARCHAR(36) NOT NULL,
  created_at DATETIME NOT NULL
);

CREATE TABLE group_members (
  group_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  role VARCHAR(20) NOT NULL, -- ADMIN | MEMBER
  PRIMARY KEY (group_id, user_id)
);`
  },
  {
    badge: "Redis Keyspace Design",
    badgeClass: "rose",
    title: "Ephemeral Keys & TTL Policies",
    desc: "Zero-disk persistence for transient verification and anti-abuse state.",
    code: `# Signup OTP & Pending Registration Hash (TTL: 120 seconds)
HSET reg:pending:<email> fullName "..." email "..." passwordHash "..." upiId "..." otp "482910"
EXPIRE reg:pending:<email> 120

# Signup OTP Dispatch Cooldown
SET otp:rate:<email> "1" EX 45 NX

# Forgot-Password OTP (TTL: 120 seconds)
SET pwdreset:pending:<email> "918273" EX 120
SET pwdreset:rate:<email> "1" EX 45 NX`
  },
  {
    badge: "Core DTO Contracts",
    badgeClass: "violet",
    title: "AuthDtos & GroupDtos (Java 21 Records)",
    desc: "Immutable API contracts shared between auth-user-service and splitledger-web.",
    code: `public record MessageResponse(String message, Long expiresInSeconds) {
    public MessageResponse(String message) { this(message, null); }
}

public record UserSummary(
    String id, String fullName, String email, String upiId, String avatarUrl
) {}

public record MemberDetail(
    String userId, String fullName, String email, String upiId,
    GroupRole role, String avatarUrl
) {}

public record UpdateProfileRequest(
    @NotBlank @Size(max = 100) String fullName,
    @NotBlank @Size(max = 100) String upiId,
    String avatarUrl
) {}`
  },
  {
    badge: "Frontend Avatar & Graph LLD",
    badgeClass: "emerald",
    title: "Client Canvas Compression & SVG ClipPath",
    desc: "How profile photos are compressed on upload and rendered across every component.",
    code: `// 1. ProfileView.tsx (Edit Profile Mode Only)
// Crops center square -> resizes to 256x256 -> exports JPEG (0.82 quality, ~25KB)
ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, 256, 256);
const dataUrl = canvas.toDataURL('image/jpeg', 0.82);

// 2. Global Propagation:
// - Top Header Bar (App.tsx)
// - Group Member Cards (App.tsx via MemberDetail.avatarUrl)
// - Smart Simplify Graph Nodes (SimplifiedDebtGraph.tsx via <clipPath> + <image>)`
  }
];

const FLOWS = [
  {
    id: "otp-signup",
    label: "1. Signup & 2-Min OTP Verification",
    steps: [
      { title: "User Submits Registration Form", desc: "<code>AuthScreen.tsx</code> sends <code>POST /api/v1/auth/register/init</code> with fullName, email, password, and optional UPI ID." },
      { title: "Rate-Limit & Duplicate Check", desc: "<code>AuthService</code> verifies email uniqueness in MySQL and checks <code>otp:rate:&lt;email&gt;</code> in Redis to block spam." },
      { title: "Redis Staging (120s TTL) & SMTP Dispatch", desc: "Stores BCrypt-hashed password + 6-digit OTP in <code>reg:pending:&lt;email&gt;</code> with a 120-second TTL, sends email via Gmail SMTP, and returns <code>expiresInSeconds: 120</code>." },
      { title: "Live 02:00 Frontend Countdown & Verification", desc: "Frontend starts the <code>02:00</code> timer; submitting the 6-digit OTP calls <code>/register/verify</code>, persists the <code>User</code> row in MySQL, deletes the Redis key, and issues an RS256 JWT." }
    ]
  },
  {
    id: "google-oauth",
    label: "2. Google OAuth2 Sign-In + Auto Avatar",
    steps: [
      { title: "Google Identity Services Token Acquisition", desc: "Client completes Google Sign-In (over localhost or HTTPS tunnel) and receives a signed Google OIDC ID token." },
      { title: "Backend Signature & Audience Verification", desc: "<code>AuthService.googleLogin()</code> validates the token signature and client ID using <code>GoogleIdTokenVerifier</code>." },
      { title: "Just-In-Time User Provisioning & Picture Sync", desc: "Looks up the user by email in MySQL; if new, creates the account and saves <code>payload.get(\"picture\")</code> into <code>users.avatar_url</code>." },
      { title: "RS256 Session Issuance", desc: "Returns SplitLedger's RS256 JWT + <code>UserSummary</code> (including <code>avatarUrl</code>), immediately populating the header and group nodes." }
    ]
  },
  {
    id: "avatar-propagation",
    label: "3. Profile Photo Edit & Global UI Propagation",
    steps: [
      { title: "Enter Edit Profile Mode", desc: "In <code>ProfileView.tsx</code>, clicking <b>Edit Profile</b> reveals the Profile Photo uploader while keeping the view header clean." },
      { title: "Browser Canvas Compression (256×256)", desc: "Selected image is center-cropped and drawn onto a <code>256×256</code> HTML5 canvas, producing a ~25 KB JPEG data URL with zero S3/MinIO overhead." },
      { title: "Persist via PATCH /api/v1/users/me", desc: "Saving updates <code>users.avatar_url</code> (<code>MEDIUMTEXT</code> added by Flyway <code>V2__add_user_avatar_url.sql</code>)." },
      { title: "Global Re-Render Across All Views", desc: "<code>onProfileUpdated()</code> refreshes <code>user</code> and <code>groups</code>, displaying the photo in <b>My Profile</b>, the <b>Top Header</b>, <b>Group Member Cards</b>, and <b>Smart Simplify SVG Nodes</b>." }
    ]
  },
  {
    id: "upi-settlement",
    label: "4. Expense Split → Smart Simplify → Zero-Custody UPI UTR",
    steps: [
      { title: "Multi-Mode Expense Creation", desc: "User logs an expense in <code>App.tsx</code> (Equal, Exact, Percentage, or Shares); <code>expense-ledger-service</code> calculates exact splits and updates group balances." },
      { title: "Min-Cash-Flow Graph Simplification", desc: "<code>SimplifiedDebtGraph.tsx</code> renders debtor-to-creditor arrows with member profile photos and computes the minimum number of transfers." },
      { title: "Direct P2P UPI Deep Link / QR Payment", desc: "Tapping <b>Pay</b> opens <code>UpiSettlementModal.tsx</code> with a direct <code>upi://pay</code> URI and QR code pointing straight to the payee's UPI ID (zero wallet custody)." },
      { title: "12-Digit UTR Submission & Kafka Email Alert", desc: "Payer submits the 12-digit UTR to <code>settlement-wallet-service</code>, which publishes a Kafka event consumed by <code>notification-analytics-service</code> to email the payee." }
    ]
  }
];

const CHANGELOG = [
  {
    phase: "Phase 1 • Multi-Module Backend & Infrastructure Foundation",
    title: "Java 21, Spring Boot Microservices, Docker Compose, MySQL, Redis & Kafka",
    desc: "Structured splitledger-parent, common-events, auth-user-service, expense-ledger-service, settlement-wallet-service, notification-analytics-service, and API Gateway with Asia/Kolkata timezone alignment."
  },
  {
    phase: "Phase 2 • RS256 JWT, 2-Minute Redis OTP & Gmail SMTP",
    title: "End-to-End Authentication, Forgot-Password OTP & Frontend Timer Sync",
    desc: "Implemented asymmetric RS256 JWT signing, Google OAuth2 ID token login, 120-second Redis-backed signup/reset OTPs with Gmail SMTP delivery, and aligned both AuthScreen.tsx and ProfileView.tsx countdown timers to 02:00."
  },
  {
    phase: "Phase 3 • Zero-Custody UPI Settlements & Smart Simplify Graph",
    title: "Multi-Mode Expense Splits, UTR Verification & Interactive Debt Graph",
    desc: "Built Equal/Exact/Percentage/Shares splitting, interactive SVG Smart Simplify graph, direct upi://pay QR settlement modal, 12-digit UTR tracking, Kafka-driven email alerts, and 3-category Support tickets."
  },
  {
    phase: "Phase 4 • Hook Stability, Edit-Mode Profile Photos & Global Avatar Sync",
    title: "Flyway V2 Migration, 256×256 Canvas Compression & Cross-UI Avatars",
    desc: "Fixed React Rules-of-Hooks ordering for the 5-minute inactivity timer, added Flyway V2__add_user_avatar_url.sql, restricted photo upload/remove controls to Edit Profile mode, and propagated user photos across the header, group member cards, and Smart Simplify SVG nodes."
  }
];

function renderInspector(nodeKey) {
  const n = NODES[nodeKey];
  if (!n) return;
  const inspector = document.getElementById("nodeInspector");
  inspector.innerHTML = `
    <span class="badge ${n.badgeClass}">${n.badge}</span>
    <h3>${n.title}</h3>
    <p class="subtitle">${n.subtitle}</p>
    <div class="detail-block">
      <h4>Internal LLD &amp; Responsibilities</h4>
      <ul class="detail-list">
        ${n.components.map(c => `<li>${c}</li>`).join("")}
      </ul>
    </div>
    <div class="detail-block">
      <h4>Contracts, Ports &amp; Keys</h4>
      <ul class="detail-list">
        ${n.endpoints.map(e => `<li>${e}</li>`).join("")}
      </ul>
    </div>
  `;
}

function initTabs() {
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
    });
  });
}

function initNodes() {
  document.querySelectorAll(".arch-node").forEach(card => {
    card.addEventListener("click", () => {
      document.querySelectorAll(".arch-node").forEach(c => c.classList.remove("selected"));
      card.classList.add("selected");
      renderInspector(card.dataset.node);
    });
  });
  renderInspector("frontend");
}

function renderSecurity() {
  document.getElementById("securityCards").innerHTML = SECURITY_ITEMS.map(item => `
    <article class="info-card searchable">
      <span class="badge ${item.badgeClass}">${item.badge}</span>
      <h3>${item.title}</h3>
      <p>${item.desc}</p>
    </article>
  `).join("");
}

function renderLld() {
  document.getElementById("lldContainer").innerHTML = LLD_BLOCKS.map(b => `
    <article class="lld-card searchable">
      <span class="badge ${b.badgeClass}">${b.badge}</span>
      <h3>${b.title}</h3>
      <p>${b.desc}</p>
      <pre class="schema-box">${b.code}</pre>
    </article>
  `).join("");
}

function renderFlows() {
  const selector = document.getElementById("flowSelector");
  const timeline = document.getElementById("flowTimeline");

  const showFlow = (flowId) => {
    const flow = FLOWS.find(f => f.id === flowId) || FLOWS[0];
    selector.querySelectorAll(".flow-pill").forEach(p => {
      p.classList.toggle("active", p.dataset.flow === flow.id);
    });
    timeline.innerHTML = flow.steps.map((s, i) => `
      <div class="flow-step">
        <div class="step-num">${i + 1}</div>
        <div>
          <h4>${s.title}</h4>
          <p>${s.desc}</p>
        </div>
      </div>
    `).join("");
  };

  selector.innerHTML = FLOWS.map((f, idx) => `
    <button type="button" class="flow-pill ${idx === 0 ? "active" : ""}" data-flow="${f.id}">${f.label}</button>
  `).join("");

  selector.querySelectorAll(".flow-pill").forEach(btn => {
    btn.addEventListener("click", () => showFlow(btn.dataset.flow));
  });
  showFlow(FLOWS[0].id);
}

function renderChangelog() {
  document.getElementById("changelogList").innerHTML = CHANGELOG.map(c => `
    <article class="timeline-card searchable">
      <span class="badge emerald">${c.phase}</span>
      <h3>${c.title}</h3>
      <p>${c.desc}</p>
    </article>
  `).join("");
}

function initSearchAndTheme() {
  document.getElementById("themeBtn").addEventListener("click", () => {
    document.body.classList.toggle("light");
  });

  document.getElementById("archSearch").addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    document.querySelectorAll(".arch-node, .searchable").forEach(el => {
      const match = !q || el.textContent.toLowerCase().includes(q);
      el.classList.toggle("hidden-by-search", !match);
    });
  });
}

initTabs();
initNodes();
renderSecurity();
renderLld();
renderFlows();
renderChangelog();
initSearchAndTheme();
