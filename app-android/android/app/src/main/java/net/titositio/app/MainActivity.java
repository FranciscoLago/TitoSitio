package net.titositio.app;

import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.webkit.WebView;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.core.splashscreen.SplashScreen;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

public class MainActivity extends BridgeActivity {

    private volatile boolean webLista = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Pantalla de arranque animada; se mantiene hasta que la web ha cargado para no ver destellos.
        SplashScreen splash = SplashScreen.installSplashScreen(this);
        final long inicio = System.currentTimeMillis();
        splash.setKeepOnScreenCondition(() -> !webLista && System.currentTimeMillis() - inicio < 6000);
        super.onCreate(savedInstanceState);

        bridge.addWebViewListener(new WebViewListener() {
            @Override
            public void onPageLoaded(WebView webView) {
                webLista = true;
            }
        });

        // Android 13+: permiso para mostrar el aviso fijo mientras se graba una ruta.
        if (Build.VERSION.SDK_INT >= 33 &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(this, new String[] { Manifest.permission.POST_NOTIFICATIONS }, 1);
        }
    }
}
