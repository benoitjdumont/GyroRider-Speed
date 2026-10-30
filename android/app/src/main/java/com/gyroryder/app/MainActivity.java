package com.gyroryder.app;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(SpeedNotificationPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
