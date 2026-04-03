export const CONTRACT_ADDRESS = "0xYour_Deployed_Contract_Address_Here";

// Paste the compiled ABI from Remix or Hardhat here
export const CONTRACT_ABI =[
  "function addCandidate(string memory _name) public",
  "function startVoting() public",
  "function endVoting() public",
  "function vote(uint256 _candidateId) public",
  "function getAllCandidates() public view returns (tuple(uint256 id, string name, uint256 voteCount)[])",
  "function getWinner() public view returns (tuple(uint256 id, string name, uint256 voteCount))",
  "function state() public view returns (uint8)",
  "function owner() public view returns (address)",
  "function voters(address) public view returns (bool)"
];