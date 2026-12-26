package dev.gradebondhu.app;

import static org.junit.Assert.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.junit.Test;

public class PackagedAssetsTest {
    private static final Path ASSETS = Path.of("src/main/assets");
    private static final Path WEB = ASSETS.resolve("public");

    @Test public void entryPointLoadsOnlyBundledFiles() throws Exception {
        String html = Files.readString(WEB.resolve("index.html"));
        Matcher links = Pattern.compile("(?:src|href)=\"([^\"]+)\"").matcher(html);
        boolean module = false;
        while (links.find()) {
            String url = links.group(1);
            assertTrue(url, url.startsWith("/") && !url.startsWith("//"));
            Path file = WEB.resolve(url.substring(1)).normalize();
            assertTrue(url, file.startsWith(WEB) && Files.isRegularFile(file));
            module |= url.endsWith(".js");
        }
        assertTrue("Missing bundled JS entry", module);
        assertTrue(Files.isRegularFile(WEB.resolve("webview-help.html")));
    }

    @Test public void publicDocumentsAvailableOffline() throws Exception {
        for (String prefix : new String[] {"", "bn/"}) {
            for (String slug : new String[] {"about", "privacy-policy", "delete-data"}) {
                String html = Files.readString(WEB.resolve(prefix + slug + ".html"));
                assertTrue(html.contains("<h1>"));
                assertTrue(html.contains("Grade Bondhu"));
                assertTrue(html.contains("PORTFOLIO/#contact"));
                assertFalse(html.contains("<script"));
            }
        }
    }

    @Test public void nativeStorageAndOfflineOriginAreConfigured() throws Exception {
        String config = Files.readString(ASSETS.resolve("capacitor.config.json")).replaceAll("\\s", "");
        assertTrue(config.contains("\"androidScheme\":\"https\""));
        assertFalse(config.contains("\"url\":"));
        assertTrue(config.contains("\"allowMixedContent\":false"));
        String plugins = Files.readString(ASSETS.resolve("capacitor.plugins.json"));
        assertTrue(plugins.contains("CapacitorSQLitePlugin"));
        assertTrue(plugins.contains("AppPlugin"));
    }

    @Test public void noOwnerSnapshotOrTestPayloadInApplication() throws Exception {
        try (var files = Files.walk(ASSETS)) {
            assertFalse(files.anyMatch(f -> f.getFileName().toString()
                .matches("(?i).*\\.vault.*|academic-record.*|cases\\.js|.*\\.keystore|\\.env.*")));
        }
    }
}
