package com.hvalles.brotes;

import android.os.Bundle;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Atrás cierra el panel abierto o pone la pausa; en el invernadero, minimiza el juego.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                getBridge().getWebView().evaluateJavascript(
                    "!!(window.BROTES && BROTES.app && BROTES.app.atras())",
                    (hecho) -> { if (!"true".equals(hecho)) moveTaskToBack(true); }
                );
            }
        });
    }
}
