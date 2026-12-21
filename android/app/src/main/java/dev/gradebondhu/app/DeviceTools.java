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
    private boolean confirmed;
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
    @PluginMethod public void getLock(PluginCall call) {
        secureWindow();
        JSObject out=new JSObject();out.put("enabled",enabled());call.resolve(out);
    }
    @PluginMethod public void setLock(PluginCall call) {
        if(!confirmed){call.reject("Authentication required");return;}
        confirmed=false;
        if(!getContext().getSharedPreferences("guard", Context.MODE_PRIVATE).edit().putBoolean("lock",call.getBoolean("enabled",false)).commit()){call.reject("Write failed");return;}
        secureWindow();call.resolve();
    }
    @PluginMethod public void auth(PluginCall call) {
        KeyguardManager manager=(KeyguardManager)getContext().getSystemService(Context.KEYGUARD_SERVICE);
        if(!manager.isDeviceSecure()){call.reject("No device credential");return;}
        Intent auth=manager.createConfirmDeviceCredentialIntent("Grade Bondhu",null);
        if(auth==null){call.reject("No authentication");return;}
        startActivityForResult(call,auth,"authenticated");
    }
    @ActivityCallback private void authenticated(PluginCall call,ActivityResult result) {
        if(call==null)return;
        confirmed=result.getResultCode()==Activity.RESULT_OK;
        if(confirmed)call.resolve();else call.reject("Cancelled");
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
