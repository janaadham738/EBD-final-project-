# Coin Bloom

**Course:** Electronic Business Development (BINF 503) · Winter 2026
**Instructor:** Dr. Nourhan Hamdi
**Teaching Assistants:** Mr. Nour Gaser, Mr. Omar Alaa, Ms. Mariam Khalid, Mr. Younes Zied, Mr. Mahmoud Hani

## 1. Team

| Name | Student ID | Tutorial group | GitHub username |
|---|---|---|---|
| Farida Alaa | 16001437 | T9 | Farida3105 |
| Jana Adham | 16001510 | T9 | janaadham738 |
| Ali Kawas | 16009553 | T9 | AliKawas2006-UA07 |
| Omar Ahmed | 16001808 | T9 | OmarAhmed171 |
| Hana Salah | 16002491 | T9 | HANA2210G |
| Omar Hussien | 16002251 | T7 | Omarhuss116 |

## 2. The idea

CoinBloom is a web application designed to help children develop good money-management and saving habits from an early age. The application allows children to create personal savings goals, record their savings, and track their progress towards achieving their goals. Parents can monitor their children's savings activities, provide allowances, and manage withdrawal requests. The main purpose of the application is to make saving money simple and enjoyable while teaching children the importance of financial responsibility.

## 3. Features

### 3.1 The full product

- Registration and login for parents and children.
- Separate dashboards for parents and children.
- Children can create and manage personal savings goals.
- Children can record their savings and deposits.
- Children can track their savings balances and progress.
- Parents can monitor their children's savings activities.
- Parents can provide allowances to their children.
- Children can submit withdrawal requests.
- Parents can approve or reject withdrawal requests.
- Users can view savings and transaction history.
- Children can receive educational tips about saving money.
- Children can earn rewards for completing savings goals.

### 3.2 The use cases we will build

| # | Use case | What the user does | What they see | What is stored |
|---|---|---|---|---|
| 1 | Registration and login | Registers with name, email and password; logs in with email and password | Their home page, with their name in the header | A User, with the password hashed |
| 2 | Create savings goals | The child enters a goal name, target amount and deadline, then creates the goal | A new savings goal with its target amount and progress | A SavingsGoal containing the child's ID, goal name, target amount, current amount and deadline |
| 3 | Add savings | The child enters an amount they have saved and selects the savings goal | A confirmation and updated savings goal progress | A Transaction recording the child, goal, amount, type and date; the goal's current amount is updated |
| 4 | Request a withdrawal | The child selects a savings goal, enters the amount they want to withdraw and provides a reason | A confirmation that the withdrawal request is pending | A WithdrawalRequest containing the child, parent, goal, amount, reason and pending status |
| 5 | Manage withdrawal requests | The parent views a child's pending request and approves or rejects it | A confirmation showing whether the request was approved or rejected | The WithdrawalRequest status is updated; if approved, a withdrawal Transaction is recorded and the goal's current amount is reduced |
| 6 | Add allowance | The parent selects a child and enters an allowance amount | A confirmation that the allowance was added and an updated savings balance | A Transaction recording the child, parent, allowance amount, type and date |

## 4. Who owns what

| Member | Use case |
|---|---|
| Omar Hussien | 1. Registration and login |
| Farida Alaa | 2. Create savings goals |
| Jana Adham | 3. Add savings |
| Omar Ahmed | 4. Request a withdrawal |
| Ali Kawas | 5. Manage withdrawal requests |
| Hana Salah | 6. Add allowance |

## 5. Data model

### User

```js
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // stored hashed, never as plain text

  role: {
    type: String,
    enum: ["parent", "child"],
    required: true
  },

  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  }
});
```

### SavingsGoal

```js
const savingsGoalSchema = new mongoose.Schema({
  child: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  title: { type: String, required: true },
  targetAmount: { type: Number, required: true },
  currentAmount: { type: Number, default: 0 },
  deadline: { type: Date },
  status: {
    type: String,
    enum: ["active", "completed"],
    default: "active"
  }
});
```

### Transaction

```js
const transactionSchema = new mongoose.Schema({
  child: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  goal: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "SavingsGoal",
    required: true
  },
  amount: { type: Number, required: true },
  type: {
    type: String,
    enum: ["deposit", "withdrawal", "allowance"],
    required: true
  },
  date: { type: Date, default: Date.now }
});
```

### WithdrawalRequest

```js
const withdrawalRequestSchema = new mongoose.Schema({
  child: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  goal: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "SavingsGoal",
    required: true
  },
  amount: { type: Number, required: true },
  reason: { type: String, required: true },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending"
  },
  date: { type: Date, default: Date.now }
});
```