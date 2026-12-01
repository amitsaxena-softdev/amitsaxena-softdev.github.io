package site;

import java.util.List;
import java.util.OptionalInt;
import java.util.Random;
import org.teavm.jso.JSExport;
import org.teavm.jso.JSFunctor;
import org.teavm.jso.JSObject;
import uttt.ai.Difficulty;
import uttt.engine.Game;
import uttt.engine.Move;
import uttt.engine.Player;

/**
 * What the web page can call. This is the only Java written for the site: the rules ({@link Game})
 * and the computer player ({@link uttt.ai.MctsAgent}) are the game repository's own code.
 *
 * <p>The module holds one game at a time. Moves are numbers from 0 to 80 (board × 9 + cell, both
 * counted from the top left), and positions are returned as JSON.
 */
public final class WebEngine {

    private static Game game = new Game();

    private WebEngine() {}

    /** Receives the search's progress: every 1,000 simulated games and once at the end. */
    @JSFunctor
    public interface Progress extends JSObject {
        void report(int iterations, boolean done);
    }

    /** Starts a new game: empty boards, X to move anywhere. */
    @JSExport
    public static void reset() {
        game = new Game();
    }

    /** Plays a move for the player whose turn it is; throws if the move breaks the rules. */
    @JSExport
    public static void play(int move) {
        game.play(Move.of(move / 9, move % 9));
    }

    /**
     * Lets the computer choose a move for the player whose turn it is, at a strength named like
     * {@link Difficulty} ("EASY", "MEDIUM" or "HARD"). The move is returned, not played.
     */
    @JSExport
    public static int think(String level, Progress progress) {
        // java.util.Random: TeaVM has no SplittableRandom, which the desktop app uses.
        Move move = Difficulty.valueOf(level)
                .createAgent(new Random())
                .chooseMove(game.copy(), progress::report);
        return move.board() * 9 + move.cell();
    }

    /**
     * The position as JSON: the 81 cells and the 9 boards ("." empty or undecided, "X", "O",
     * "=" drawn), which cells are legal ("1" or "0"), the player to move, the game's status, the
     * forced board, the last move (-1 for none) and the boards of the winning line.
     */
    @JSExport
    public static String state() {
        StringBuilder cells = new StringBuilder(81);
        StringBuilder legal = new StringBuilder(81);
        StringBuilder boards = new StringBuilder(9);
        for (int board = 0; board < 9; board++) {
            for (int cell = 0; cell < 9; cell++) {
                cells.append(game.owner(board, cell).map(Player::name).orElse("."));
                legal.append(game.isLegal(Move.of(board, cell)) ? '1' : '0');
            }
            boards.append(switch (game.boardStatus(board)) {
                case X_WON -> 'X';
                case O_WON -> 'O';
                case DRAW -> '=';
                case IN_PROGRESS -> '.';
            });
        }
        OptionalInt forced = game.forcedBoard();
        int last = game.lastMove().map(move -> move.board() * 9 + move.cell()).orElse(-1);
        List<Integer> line = game.winningLine();
        return "{\"cells\":\"" + cells + "\",\"boards\":\"" + boards + "\",\"legal\":\"" + legal
                + "\",\"player\":\"" + game.currentPlayer().name() + "\",\"status\":\""
                + game.status().name() + "\",\"forced\":" + forced.orElse(-1) + ",\"last\":" + last
                + ",\"line\":" + line + "}";
    }

    /** The strength levels with their search budgets, as JSON, so the page shows the code's values. */
    @JSExport
    public static String levels() {
        StringBuilder json = new StringBuilder("[");
        for (Difficulty level : Difficulty.values()) {
            if (json.length() > 1) {
                json.append(',');
            }
            json.append("{\"name\":\"").append(level.name())
                    .append("\",\"label\":\"").append(level)
                    .append("\",\"maxIterations\":").append(level.maxIterations())
                    .append(",\"timeLimitMillis\":").append(level.timeLimit().toMillis())
                    .append('}');
        }
        return json.append(']').toString();
    }
}
