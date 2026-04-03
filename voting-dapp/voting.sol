// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract Voting {
    struct Candidate {
        uint256 id;
        string name;
        uint256 voteCount;
    }

    // Enum for voting state requirement
    enum VotingState { NotStarted, InProgress, Ended }
    VotingState public state;

    address public owner;
    Candidate[] public candidates;
    
    // Mapping to track if a wallet has voted
    mapping(address => bool) public voters;

    event CandidateAdded(uint256 id, string name);
    event Voted(address voter, uint256 candidateId);
    event VotingStatusChanged(VotingState newState);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can perform this action");
        _;
    }

    modifier inState(VotingState _state) {
        require(state == _state, "Invalid voting state for this action");
        _;
    }

    constructor() {
        owner = msg.sender;
        state = VotingState.NotStarted;
    }

    function addCandidate(string memory _name) public onlyOwner inState(VotingState.NotStarted) {
        uint256 candidateId = candidates.length;
        candidates.push(Candidate(candidateId, _name, 0));
        emit CandidateAdded(candidateId, _name);
    }

    // State transition functions for the Enum
    function startVoting() public onlyOwner inState(VotingState.NotStarted) {
        state = VotingState.InProgress;
        emit VotingStatusChanged(state);
    }

    function endVoting() public onlyOwner inState(VotingState.InProgress) {
        state = VotingState.Ended;
        emit VotingStatusChanged(state);
    }

    function vote(uint256 _candidateId) public inState(VotingState.InProgress) {
        require(!voters[msg.sender], "You have already voted");
        require(_candidateId < candidates.length, "Invalid candidate ID");

        voters[msg.sender] = true;
        candidates[_candidateId].voteCount++;

        emit Voted(msg.sender, _candidateId);
    }

    function getAllCandidates() public view returns (Candidate[] memory) {
        return candidates;
    }

    function getWinner() public view inState(VotingState.Ended) returns (Candidate memory winner) {
        require(candidates.length > 0, "No candidates available");
        uint256 winningVoteCount = 0;
        uint256 winningCandidateIndex = 0;

        for (uint256 i = 0; i < candidates.length; i++) {
            if (candidates[i].voteCount > winningVoteCount) {
                winningVoteCount = candidates[i].voteCount;
                winningCandidateIndex = i;
            }
        }
        return candidates[winningCandidateIndex];
    }
}