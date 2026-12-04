package com.tallerdeyamil.app;

import android.app.Activity;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.games.PlayGames;
import com.google.android.gms.games.PlayGamesSdk;
import com.google.android.gms.games.SnapshotsClient;
import com.google.android.gms.games.snapshot.Snapshot;
import com.google.android.gms.games.snapshot.SnapshotMetadataChange;
import java.nio.charset.StandardCharsets;

/**
 * Optional cloud save with Google Play Games (Saved Games), offered only to grown-ups behind the
 * parental gate (src/cloud.ts, src/ui/backup.ts). The game sends one snapshot: the same JSON as the
 * in-game backup. Nothing happens until a Play Games project id is set at build time
 * (PLAY_GAMES_APP_ID, see android/app/build.gradle and docs/PUBLICAR.md): without it this plugin
 * reports "not available" and never touches the Play Games SDK.
 */
@CapacitorPlugin(name = "PlayGames")
public class PlayGamesPlugin extends Plugin {

    private boolean initialized = false;

    private boolean configured() {
        int id = getContext().getResources().getIdentifier("game_services_project_id", "string", getContext().getPackageName());
        if (id == 0) return false;
        String value = getContext().getString(id).trim();
        return value.matches("\\d{6,}");
    }

    private boolean ready() {
        if (!configured()) return false;
        if (!initialized) {
            PlayGamesSdk.initialize(getContext());
            initialized = true;
        }
        return true;
    }

    @PluginMethod
    public void available(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("available", configured());
        call.resolve(ret);
    }

    @PluginMethod
    public void signIn(PluginCall call) {
        Activity activity = getActivity();
        if (!ready() || activity == null) { call.reject("not available"); return; }
        PlayGames.getGamesSignInClient(activity).isAuthenticated().addOnCompleteListener(check -> {
            boolean already = check.isSuccessful() && check.getResult().isAuthenticated();
            if (already) { resolveSigned(call, true); return; }
            PlayGames.getGamesSignInClient(activity).signIn().addOnCompleteListener(task ->
                resolveSigned(call, task.isSuccessful() && task.getResult().isAuthenticated()));
        });
    }

    private void resolveSigned(PluginCall call, boolean signedIn) {
        JSObject ret = new JSObject();
        ret.put("signedIn", signedIn);
        call.resolve(ret);
    }

    @PluginMethod
    public void save(PluginCall call) {
        Activity activity = getActivity();
        String name = call.getString("name", "taller");
        String data = call.getString("data", "");
        String description = call.getString("description", "");
        if (!ready() || activity == null) { call.reject("not available"); return; }
        SnapshotsClient snapshots = PlayGames.getSnapshotsClient(activity);
        snapshots.open(name, true, SnapshotsClient.RESOLUTION_POLICY_MOST_RECENTLY_MODIFIED).addOnCompleteListener(open -> {
            if (!open.isSuccessful() || open.getResult().isConflict() || open.getResult().getData() == null) { call.reject("open failed"); return; }
            Snapshot snapshot = open.getResult().getData();
            snapshot.getSnapshotContents().writeBytes(data.getBytes(StandardCharsets.UTF_8));
            SnapshotMetadataChange change = new SnapshotMetadataChange.Builder().setDescription(description).build();
            snapshots.commitAndClose(snapshot, change).addOnCompleteListener(done -> {
                if (done.isSuccessful()) call.resolve(); else call.reject("save failed");
            });
        });
    }

    @PluginMethod
    public void load(PluginCall call) {
        Activity activity = getActivity();
        String name = call.getString("name", "taller");
        if (!ready() || activity == null) { call.reject("not available"); return; }
        SnapshotsClient snapshots = PlayGames.getSnapshotsClient(activity);
        snapshots.open(name, true, SnapshotsClient.RESOLUTION_POLICY_MOST_RECENTLY_MODIFIED).addOnCompleteListener(open -> {
            if (!open.isSuccessful() || open.getResult().isConflict() || open.getResult().getData() == null) { call.reject("open failed"); return; }
            Snapshot snapshot = open.getResult().getData();
            String text = "";
            try {
                byte[] bytes = snapshot.getSnapshotContents().readFully();
                text = new String(bytes, StandardCharsets.UTF_8);
            } catch (Exception e) {
                call.reject("read failed");
                snapshots.discardAndClose(snapshot);
                return;
            }
            snapshots.discardAndClose(snapshot);
            JSObject ret = new JSObject();
            ret.put("data", text);
            call.resolve(ret);
        });
    }
}
