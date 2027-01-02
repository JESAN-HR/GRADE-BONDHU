package dev.gradebondhu.app;

import android.app.Activity;
import android.app.KeyguardManager;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.print.PrintManager;
import android.view.WindowManager;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.*;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

@CapacitorPlugin(name="DeviceTools")
public class DeviceTools extends Plugin {
    private boolean enabled() {
        return getContext().getSharedPreferences("guard", Context.MODE_PRIVATE).getBoolean("lock",false);
    }
    private void secureWindow() {
        getActivity().runOnUiThread(() -> {
            int flag=WindowManager.LayoutParams.FLAG_SECURE;
            if(enabled()) getActivity().getWindow().addFlags(flag);
            else getActivity().getWindow().clearFlags(flag);
        });
    }
    @PluginMethod public void ownerSnapshot(PluginCall call) {
        // The bridge handles only ciphertext. Passwords and decrypted grades
        // never go through plugin logs, persistent storage or the network.
        try (java.io.InputStream stream = getContext().getAssets().open("owner.vault");
             java.io.BufferedReader reader = new java.io.BufferedReader(
                 new java.io.InputStreamReader(stream, StandardCharsets.US_ASCII))) {
            String line = reader.readLine();
            if (line == null || !line.startsWith("v1.") || line.length() > 60000) {
                call.reject("Invalid snapshot");
                return;
            }
            JSObject result = new JSObject();
            result.put("snapshot", line.trim());
            call.resolve(result);
        } catch (java.io.IOException e) {
            call.reject("Snapshot unavailable");
        }
    }
    @PluginMethod public void getLock(PluginCall call) {
        secureWindow();
        JSObject out=new JSObject();out.put("enabled",enabled());call.resolve(out);
    }
    @PluginMethod public void setLock(PluginCall call) {
        if (call.getBoolean("enabled") == null) {
            call.reject("Missing lock setting");
            return;
        }
        requestCredential(call, "changeLock");
    }

    @PluginMethod public void auth(PluginCall call) {
        requestCredential(call, "authenticated");
    }

    private void requestCredential(PluginCall call, String callback) {
        KeyguardManager manager = getContext().getSystemService(KeyguardManager.class);
        if (manager == null || !manager.isDeviceSecure()) {
            call.reject("No device credential");
            return;
        }
        Intent intent = manager.createConfirmDeviceCredentialIntent("Grade Bondhu", null);
        if (intent == null) {
            call.reject("No authentication");
            return;
        }
        startActivityForResult(call, intent, callback);
    }

    @ActivityCallback private void authenticated(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() == Activity.RESULT_OK) call.resolve();
        else call.reject("Cancelled");
    }

    // Apply only the setting attached to this particular credential prompt.
    @ActivityCallback private void changeLock(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() != Activity.RESULT_OK) {
            call.reject("Cancelled");
            return;
        }
        boolean saved = getContext().getSharedPreferences("guard", Context.MODE_PRIVATE)
            .edit().putBoolean("lock", call.getBoolean("enabled", false)).commit();
        if (!saved) {
            call.reject("Write failed");
            return;
        }
        secureWindow();
        call.resolve();
    }

    @PluginMethod public void save(PluginCall call) {
        Intent create=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
            .setType(call.getString("mime","application/json")).putExtra(Intent.EXTRA_TITLE,call.getString("name"));
        startActivityForResult(call,create,"destination");
    }
    @ActivityCallback private void destination(PluginCall call,ActivityResult result) {
        if(call==null)return;
        if(result.getResultCode()!=Activity.RESULT_OK||result.getData()==null||result.getData().getData()==null){call.reject("Cancelled");return;}
        Uri uri=result.getData().getData();
        getBridge().execute(() -> {
            try(OutputStream out=getContext().getContentResolver().openOutputStream(uri,"wt")){
                if(out==null)throw new java.io.IOException();
                out.write(call.getString("text","").getBytes(StandardCharsets.UTF_8));
            }catch(Exception e){call.reject("Write failed");return;}
            call.resolve();
        });
    }
    @PluginMethod public void print(PluginCall call) {
        getActivity().runOnUiThread(()->{
            try{
                PrintManager m=(PrintManager)getActivity().getSystemService(Context.PRINT_SERVICE);
                m.print("Grade Bondhu",getBridge().getWebView().createPrintDocumentAdapter("Grade Bondhu"),null);
                call.resolve();
            } catch(Exception e){call.reject("No printing service");}
        });
    }
    @PluginMethod public void open(PluginCall call) {
        Uri url=Uri.parse(call.getString("url",""));
        if(!"https".equals(url.getScheme())){call.reject("Unsupported link");return;}
        try{getActivity().startActivity(new Intent(Intent.ACTION_VIEW,url));call.resolve();}
        catch(Exception e){call.reject("No browser");}
    }
}
