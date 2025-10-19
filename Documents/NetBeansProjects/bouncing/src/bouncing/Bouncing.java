/*
 * To change this license header, choose License Headers in Project Properties.
 * To change this template file, choose Tools | Templates
 * and open the template in the editor.
 */
package bouncing;

/**
 *
 * @author DELL
 */
import java.applet.Applet;
import java.awt.Color;
import java.awt.Graphics;

public class Bouncing extends Applet implements Runnable {
    private Thread thread;
    private int x = 10;
    private int y = 100;
    private String text = "Eyasu"; // 👈 your name
    private boolean running = false;

    public void init() {
        setSize(400, 200);
        setBackground(Color.BLACK);
        setForeground(Color.YELLOW);
    }

    public void start() {
        if (thread == null) {
            running = true;
            thread = new Thread(this);
            thread.start();
        }
    }

    public void stop() {
        running = false;
        thread = null;
    }

    public void run() {
        while (running) {
            x += 5;
            if (x > getWidth()) x = 0;
            repaint();
            try { Thread.sleep(100); } catch (InterruptedException e) {}
        }
    }

    public void paint(Graphics g) {
        g.drawString(text, x, y);
    }
}

