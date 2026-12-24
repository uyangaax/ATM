import express from "express";

const app = express();
app.use(express.json());

const cards = [
  {
    number: "1001",
    pin: "1234",
    owner: "Бат",
    balance: 50000,
    pinReq: 0,
    locked: false,
  },
  {
    number: "1002",
    pin: "5678",
    owner: "Сараа",
    balance: 200000,
    pinReq: 0,
    locked: false,
  },
  {
    number: "1003",
    pin: "0000",
    owner: "Номин",
    balance: 0,
    pinReq: 0,
    locked: false,
  },
];

const logger = (req, res, next) => {
  console.log(req.method, req.url);
  next();
};

const checkCard = (req, res, next) => {
  const card = cards.find((c) => c.number === req.body.number);
  if (!card) {
    return res.status(401).json({ errorMessage: "Карт олдсонгүй" });
  }
  req.card = card;
  next();
};

const checkPin = (req, res, next) => {
  const card = req.card;

  if (card.locked) {
    return res.status(403).json({ errorMessage: "Карт түгжигдсэн байна" });
  }

  if (req.body.pin !== card.pin) {
    card.pinReq++;
    if (card.pinReq >= 3) card.locked = true;
    return res.status(401).json({ errorMessage: "PIN код буруу байна" });
  }

  card.pinReq = 0;
  next();
};

const checkAmount = (req, res, next) => {
  const amount = req.body.amount;
  if (typeof amount !== "number" || amount <= 0) {
    return res.status(400).json({ errorMessage: "Мөнгөн дүн буруу байна" });
  }
  next();
};

const checkBalance = (req, res, next) => {
  if (req.card.balance < req.body.amount) {
    return res.status(400).json({ errorMessage: "Үлдэгдэл хүрэлцэхгүй байна" });
  }
  next();
};

app.use(logger);

app.get("/", (req, res) => {
  res.status(200).json({ message: "ATM ажиллаж байна" });
});

app.post("/balance", checkCard, checkPin, (req, res) => {
  res.status(200).json({ owner: req.card.owner, balance: req.card.balance });
});

app.post(
  "/withdraw",
  checkCard,
  checkPin,
  checkAmount,
  checkBalance,
  (req, res) => {
    req.card.balance -= req.body.amount;
    res.status(200).json({ balance: req.card.balance });
  },
);

app.post("/deposit", checkCard, checkPin, checkAmount, (req, res) => {
  req.card.balance += req.body.amount;
  res.status(200).json({ balance: req.card.balance });
});

const PORT = process.env.PORT || 4001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
