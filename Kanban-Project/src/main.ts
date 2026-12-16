import "./style.css";
import "./ui/boardScreen";
import "./ui/taskForm";
import "./ui/historyBar";
import "./ui/roleSwitcher";
import "./ui/loginScreen";
import { notifyBoardChange } from "./ui/events";

// Every screen has registered itself: draw the first state of the board.
notifyBoardChange();
