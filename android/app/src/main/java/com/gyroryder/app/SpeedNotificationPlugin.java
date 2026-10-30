package com.gyroryder.app;

import android.Manifest;
import android.content.Intent;
import android.os.Build;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/** Pont JavaScript → service de notification de vitesse. Méthodes : show({title,text}), hide(). */
@CapacitorPlugin(
        name = "SpeedNotification",
        permissions = @Permission(strings = {Manifest.permission.POST_NOTIFICATIONS}, alias = "notifications")
)
public class SpeedNotificationPlugin extends Plugin {

    private boolean needsPermission() {
        return Build.VERSION.SDK_INT >= 33 && getPermissionState("notifications") != PermissionState.GRANTED;
    }

    @PluginMethod
    public void show(PluginCall call) {
        if (needsPermission()) {
            requestPermissionForAlias("notifications", call, "permissionResult");
            return;
        }
        send(call);
    }

    @PermissionCallback
    private void permissionResult(PluginCall call) {
        if (needsPermission()) {
            JSObject r = new JSObject();
            r.put("shown", false);
            r.put("reason", "denied");
            call.resolve(r);
            return;
        }
        send(call);
    }

    private void send(PluginCall call) {
        Intent i = new Intent(getContext(), SpeedService.class).setAction(SpeedService.ACTION_UPDATE);
        i.putExtra(SpeedService.EXTRA_TITLE, call.getString("title", "GyroRider Speed"));
        i.putExtra(SpeedService.EXTRA_TEXT, call.getString("text", ""));
        try {
            if (Build.VERSION.SDK_INT >= 26) getContext().startForegroundService(i);
            else getContext().startService(i);
            JSObject r = new JSObject();
            r.put("shown", true);
            call.resolve(r);
        } catch (Exception e) {
            call.reject("Notification impossible");
        }
    }

    @PluginMethod
    public void hide(PluginCall call) {
        try {
            getContext().startService(new Intent(getContext(), SpeedService.class).setAction(SpeedService.ACTION_STOP));
        } catch (Exception ignored) {
        }
        call.resolve();
    }
}
