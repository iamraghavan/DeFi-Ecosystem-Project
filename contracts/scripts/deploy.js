import hre from "hardhat";
import fs from "fs";

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);

  // Deploy Mock Token (EGSCOIN)
  const Token = await hre.ethers.getContractFactory("MockToken");
  const token = await Token.deploy("EGSCOIN", "EGS");
  await token.waitForDeployment();
  const tokenAddress = await token.getAddress();
  console.log("MockToken deployed to:", tokenAddress);

  // Mint some initial tokens to the deployer so we can give rewards
  await token.mint(deployer.address, hre.ethers.parseEther("1000000"));

  // Deploy Staking Contract
  const Staking = await hre.ethers.getContractFactory("DeFiStaking");
  // We use College Coin for both Staking and Rewards for simplicity
  const staking = await Staking.deploy(tokenAddress, tokenAddress);
  await staking.waitForDeployment();
  const stakingAddress = await staking.getAddress();
  console.log("DeFiStaking deployed to:", stakingAddress);

  // Transfer some tokens to the Staking contract so it has rewards to pay out
  await token.transfer(stakingAddress, hre.ethers.parseEther("500000"));
  console.log("Transferred 500k reward tokens to Staking Contract");

  // Save the contract addresses and ABIs to the frontend so React can use them
  const configData = {
    tokenAddress,
    stakingAddress,
  };

  fs.writeFileSync(
    "../frontend/src/contractConfig.json",
    JSON.stringify(configData, null, 2)
  );
  
  // Save ABIs
  const tokenArtifact = await hre.artifacts.readArtifact("MockToken");
  const stakingArtifact = await hre.artifacts.readArtifact("DeFiStaking");
  
  fs.writeFileSync(
    "../frontend/src/MockToken.json",
    JSON.stringify(tokenArtifact.abi, null, 2)
  );
  fs.writeFileSync(
    "../frontend/src/DeFiStaking.json",
    JSON.stringify(stakingArtifact.abi, null, 2)
  );

  console.log("Saved contract artifacts to frontend!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
