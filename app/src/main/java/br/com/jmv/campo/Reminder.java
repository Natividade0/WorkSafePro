package br.com.jmv.campo;

import android.app.*;
import android.app.job.*;
import android.content.*;
import java.time.LocalDate;
import java.util.*;

public class Reminder extends JobService {
    static void schedule(Context c){
        c.getSystemService(JobScheduler.class).schedule(new JobInfo.Builder(10,new ComponentName(c,Reminder.class))
            .setPeriodic(3600000L).setPersisted(true).build());
        check(c);
    }
    static void check(Context c){
        NotificationManager nm=c.getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel("agenda","Agenda SST",NotificationManager.IMPORTANCE_DEFAULT));
        SharedPreferences p=c.getSharedPreferences("dates",0);
        String today=LocalDate.now().toString();
        if(today.equals(p.getString("sent","")) || !nm.areNotificationsEnabled()) return;
        for(Object v:p.getAll().values()) if(v instanceof Set && ((Set<?>)v).contains(today)){
            PendingIntent open=PendingIntent.getActivity(c,0,new Intent(c,MainActivity.class),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
            try{
                nm.notify(10,new Notification.Builder(c,"agenda").setSmallIcon(R.drawable.shield)
                    .setContentTitle("Agenda de segurança").setContentText("Consulte os lembretes de hoje no SST Campo.")
                    .setContentIntent(open).setAutoCancel(true).build());
                p.edit().putString("sent",today).apply();
            }catch(SecurityException ignored){}
            return;
        }
    }
    @Override public boolean onStartJob(JobParameters job){check(this);return false;}
    @Override public boolean onStopJob(JobParameters job){return true;}
}
