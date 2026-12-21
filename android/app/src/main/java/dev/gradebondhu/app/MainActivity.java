package dev.gradebondhu.app;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(DeviceTools.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
