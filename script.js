const homeScreen = document.getElementById("homeScreen");
const difficultyScreen = document.getElementById("difficultyScreen");
const gameScreen = document.getElementById("gameScreen");

const pvpBtn = document.getElementById("pvpBtn");
const aiBtn = document.getElementById("aiBtn");
const backHome = document.getElementById("backHome");

const restartBtn = document.getElementById("restartBtn");
const menuBtn = document.getElementById("menuBtn");

const modeText = document.getElementById("modeText");
const statusText = document.getElementById("status");

const modal = document.getElementById("winModal");
const winnerText = document.getElementById("winnerText");
const continueBtn = document.getElementById("continueBtn");

const cells = document.querySelectorAll(".cell");

let board = ["","","","","","","","",""];
let currentPlayer = "X";
let gameActive = true;

let gameMode = "pvp";
let difficulty = "easy";

let aiThinking = false;

const winPatterns = [
    [0,1,2],
    [3,4,5],
    [6,7,8],
    [0,3,6],
    [1,4,7],
    [2,5,8],
    [0,4,8],
    [2,4,6]
];

function showScreen(screen){

    homeScreen.classList.remove("active");
    difficultyScreen.classList.remove("active");
    gameScreen.classList.remove("active");

    screen.classList.add("active");
}

function resetGame(){

    board = ["","","","","","","","",""];

    currentPlayer = "X";
    gameActive = true;
    aiThinking = false;

    statusText.textContent = "Turn: X";

    cells.forEach(cell => {

        cell.textContent = "";

        cell.classList.remove(
            "x",
            "o",
            "winner"
        );

    });
}

function makeMove(index, player){

    board[index] = player;

    cells[index].textContent = player;

    cells[index].classList.add(
        player.toLowerCase()
    );

    checkWinner();
}

function checkWinner(){

    for(const pattern of winPatterns){

        const [a,b,c] = pattern;

        if(
            board[a] &&
            board[a] === board[b] &&
            board[a] === board[c]
        ){

            gameActive = false;

            cells[a].classList.add("winner");
            cells[b].classList.add("winner");
            cells[c].classList.add("winner");

            winnerText.textContent =
                `🏆 ${board[a]} Wins!`;

            modal.classList.add("show");

            if(typeof confetti === "function"){

                confetti({
                    particleCount:250,
                    spread:140,
                    origin:{y:0.6}
                });

            }

            return;
        }
    }

    if(!board.includes("")){

        gameActive = false;

        winnerText.textContent =
            "🤝 Draw";

        modal.classList.add("show");

        return;
    }

    currentPlayer =
        currentPlayer === "X"
        ? "O"
        : "X";

    statusText.textContent =
        `Turn: ${currentPlayer}`;
}

function randomMove(){

    const emptyCells = board
        .map((value,index)=>
            value === ""
            ? index
            : null
        )
        .filter(value => value !== null);

    if(emptyCells.length === 0){
        return null;
    }

    return emptyCells[
        Math.floor(
            Math.random() *
            emptyCells.length
        )
    ];
}

function smartMove(){

    for(const pattern of winPatterns){

        const [a,b,c] = pattern;

        const line = [
            board[a],
            board[b],
            board[c]
        ];

        if(
            line.filter(x => x === "O").length === 2 &&
            line.includes("")
        ){

            if(board[a] === "") return a;
            if(board[b] === "") return b;
            if(board[c] === "") return c;
        }
    }

    for(const pattern of winPatterns){

        const [a,b,c] = pattern;

        const line = [
            board[a],
            board[b],
            board[c]
        ];

        if(
            line.filter(x => x === "X").length === 2 &&
            line.includes("")
        ){

            if(board[a] === "") return a;
            if(board[b] ==="") return b;
            if(board[c] === "") return c;
        }
    }

    if(board[4] === ""){
        return 4;
    }

    const corners = [0,2,6,8];

    const freeCorners =
        corners.filter(
            i => board[i] === ""
        );

    if(freeCorners.length){

        return freeCorners[
            Math.floor(
                Math.random() *
                freeCorners.length
            )
        ];
    }

    return randomMove();
}

function evaluateBoard(state){

    for(const pattern of winPatterns){

        const [a,b,c] = pattern;

        if(
            state[a] &&
            state[a] === state[b] &&
            state[a] === state[c]
        ){

            if(state[a] === "O"){
                return 10;
            }

            if(state[a] === "X"){
                return -10;
            }
        }
    }

    if(!state.includes("")){
        return 0;
    }

    return null;
}

function minimax(boardState,isMaximizing){

    const result =
        evaluateBoard(boardState);

    if(result !== null){
        return result;
    }

    if(isMaximizing){

        let bestScore = -Infinity;

        for(let i=0;i<9;i++){

            if(boardState[i] === ""){

                boardState[i] = "O";

                let score =
                    minimax(
                        boardState,
                        false
                    );

                boardState[i] = "";

                bestScore =
                    Math.max(
                        score,
                        bestScore
                    );
            }
        }

        return bestScore;

    }else{

        let bestScore = Infinity;

        for(let i=0;i<9;i++){

            if(boardState[i] === ""){

                boardState[i] = "X";

                let score =
                    minimax(
                        boardState,
                        true
                    );

                boardState[i] = "";

                bestScore =
                    Math.min(
                        score,
                        bestScore
                    );
            }
        }

        return bestScore;
    }
}

function minimaxMove(){

    let bestScore = -Infinity;
    let bestMove = null;

    for(let i=0;i<9;i++){

        if(board[i] === ""){

            board[i] = "O";

            let score =
                minimax(
                    board,
                    false
                );

            board[i] = "";

            if(score > bestScore){

                bestScore = score;
                bestMove = i;
            }
        }
    }

    return bestMove;
}

function aiMove(){

    if(!gameActive) return;

    let move;

    if(difficulty === "easy"){

        move = randomMove();

    }else if(difficulty === "medium"){

        if(Math.random() < 0.7){
            move = smartMove();
        }else{
            move = randomMove();
        }

    }else if(difficulty === "hard"){

        move = minimaxMove();

    }

    if(move !== null){

        makeMove(move,"O");

    }
}

function handleCellClick(event){

    const index =
        Number(
            event.target.dataset.index
        );

    if(
        !gameActive ||
        aiThinking ||
        board[index] !== ""
    ){
        return;
    }

    makeMove(index,currentPlayer);

    if(
        gameMode === "ai" &&
        gameActive &&
        currentPlayer === "O"
    ){

        aiThinking = true;

        statusText.textContent =
            "🤖 AI is thinking...";

        setTimeout(() => {

            aiMove();

            aiThinking = false;

            if(gameActive){

                statusText.textContent =
                    "Turn: X";
            }

        },500);
    }
}

cells.forEach(cell => {

    cell.addEventListener(
        "click",
        handleCellClick
    );

});

pvpBtn.addEventListener("click",()=>{

    gameMode = "pvp";

    modeText.textContent =
        "Mode: Player vs Player";

    resetGame();

    showScreen(gameScreen);

});

aiBtn.addEventListener("click",()=>{

    showScreen(difficultyScreen);

});

document
.querySelectorAll(".difficulty-btn")
.forEach(button=>{

    button.addEventListener("click",()=>{

        difficulty =
            button.dataset.level;

        gameMode = "ai";

        modeText.textContent =
            `Mode: AI (${difficulty})`;

        resetGame();

        showScreen(gameScreen);

    });

});

backHome.addEventListener("click",()=>{

    showScreen(homeScreen);

});

menuBtn.addEventListener("click",()=>{

    showScreen(homeScreen);

});

restartBtn.addEventListener("click",()=>{

    resetGame();

});

continueBtn.addEventListener("click",()=>{

    modal.classList.remove("show");

    resetGame();

});