package dev.gradebondhu.app;

import static org.junit.Assert.*;
import androidx.test.core.app.ActivityScenario;
import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;
import java.io.InputStream;
import java.util.Scanner;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.TimeUnit;
import org.junit.Test;
import org.junit.runner.RunWith;

@RunWith(AndroidJUnit4.class)
public class OfflineTest {
    private String js(ActivityScenario<MainActivity> app, String expression) throws Exception {
        ArrayBlockingQueue<String> result = new ArrayBlockingQueue<>(1);
        app.onActivity(a -> a.getBridge().getWebView().evaluateJavascript(expression, result::offer));
        return result.poll(45,TimeUnit.SECONDS);
    }
    @Test public void packagedEngineAndSQLite() throws Exception {
        try (ActivityScenario<MainActivity> app=ActivityScenario.launch(MainActivity.class);
             InputStream input=InstrumentationRegistry.getInstrumentation().getContext().getAssets().open("cases.js");
             Scanner scanner=new Scanner(input,"UTF-8")) {
            for(int i=0;i<80;i++) {
                if ("true".equals(js(app,"!!document.querySelector('.course')"))) break;
                Thread.sleep(500);
            }
            assertEquals("true",js(app,"!!document.querySelector('.course')"));
            assertEquals("50",js(app,scanner.useDelimiter("\\A").next()+"\n;GradeCases.check()"));
            // This check runs in an isolated, empty test installation.
            assertEquals("true",js(app,"(()=>{const s=document.querySelectorAll('.course select')[1];s.value='A+';s.dispatchEvent(new Event('change',{bubbles:true}));return true})()"));
            for(int i=0;i<60;i++){
                if("true".equals(js(app,"document.body.innerText.includes('Saved on this device')"))) break;
                Thread.sleep(500);
            }
            assertEquals("true",js(app,"document.body.innerText.includes('Saved on this device') && document.querySelector('.score').textContent==='4.00'"));
            app.recreate();
            for(int i=0;i<60;i++){
                if("true".equals(js(app,"document.querySelector('.score')?.textContent==='4.00'"))) return;
                Thread.sleep(500);
            }
            fail("Draft was not restored after recreation");
        }
    }
}
