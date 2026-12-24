const accounts = new Map([
    [
        "carlos",
            {
                id: "carlos",
                username: "carlos",
                password: "carlos123",
                balance: 12000.0
            }
    ],

    [
        "brenda",
            {
                id: "brenda",
                username: "brenda",
                password: "brenda123",
                balance: 13040.0
            }
    ],
]);

const transactions = [];

function getAccount(username){
    return accounts.get(username);
}

function transfer(from, to, amount){
    const sender = accounts.get(from);
    const recipient = accounts.get(to);

    if (!sender || !recipient) {    
        throw new Error("Account not found");
    }

    sender.balance -= amount;
    recipient.balance += amount;

    const transaction = {
        id: transactions.length + 1,
        from,
        to,
        amount,
        timestamp: new Date().toISOString()
    };

    transactions.push(transaction);

    return transaction;

}

module.exports = {
    accounts,
    transactions,
    getAccount,
    transfer
}