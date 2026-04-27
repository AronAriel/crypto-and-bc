const { ethers } = require("hardhat");

async function main() {

    const [owner1, owner2, owner3, recipient] = await ethers.getSigners();

    const walletAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

    const wallet = await ethers.getContractAt("MultiSigWallet", walletAddress);

    console.log("Owner1:", owner1.address);
    console.log("Owner2:", owner2.address);
    console.log("Recipient:", recipient.address);

    // 👉 отправляем ETH в контракт
    console.log("Funding contract...");
    await owner1.sendTransaction({
        to: walletAddress,
        value: ethers.parseEther("0.1")
    });

    console.log("Contract funded");

    // 👉 создаём транзакцию
    console.log("Submitting transaction...");
    await wallet.connect(owner1).submitTransaction(
        recipient.address,
        ethers.parseEther("0.01"),
        "0x"
    );

    console.log("Transaction submitted");

    // 👉 подтверждения
    await wallet.connect(owner1).confirmTransaction(0);
    console.log("Owner1 confirmed");

    await wallet.connect(owner2).confirmTransaction(0);
    console.log("Owner2 confirmed");

    // 👉 выполнение
    console.log("Executing transaction...");
    await wallet.connect(owner1).executeTransaction(0);

    console.log("Transaction executed SUCCESS");
}

main().catch(console.error);