package br.com.jmv.campo;

import android.app.*;
import android.app.job.*;
import android.content.*;
import android.util.Log;
import java.time.LocalDate;
import java.util.*;

public class Reminder extends JobService {
    static void schedule(Context c){
        try{
            JobScheduler scheduler=c.getSystemService(JobScheduler.class);
            if(scheduler!=null&&scheduler.getPendingJob(10)==null)
                scheduler.schedule(new JobInfo.Builder(10,new ComponentName(c,Reminder.class))
                    .setPeriodic(3600000L).setPersisted(true).build());
            check(c);
        }catch(RuntimeException e){Log.w("SSTCampo","Falha ao agendar lembretes",e);}
    }
    static boolean due(Set<?> values,String today){
        for(Object value:values)if(value instanceof String){
            String v=(String)value;
            if(v.equals(today))return true;
            if(v.matches("after:[0-9]{4}-[0-9]{2}-[0-9]{2}")&&v.substring(6).compareTo(today)<=0)return true;
        }
        return false;
    }
    static void check(Context c){
        try{
            NotificationManager nm=c.getSystemService(NotificationManager.class);
            if(nm==null||!nm.areNotificationsEnabled())return;
            nm.createNotificationChannel(new NotificationChannel("agenda","Agenda SST",NotificationManager.IMPORTANCE_DEFAULT));
            SharedPreferences p=c.getSharedPreferences("dates",0);
            String today=LocalDate.now().toString();
            if(today.equals(p.getString("sent","")))return;
            for(Object v:p.getAll().values())if(v instanceof Set&&due((Set<?>)v,today)){
                PendingIntent open=PendingIntent.getActivity(c,0,new Intent(c,MainActivity.class),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
                nm.notify(10,new Notification.Builder(c,"agenda").setSmallIcon(R.drawable.shield)
                    .setContentTitle("Agenda de segurança").setContentText("Consulte os prazos e lembretes no SST Campo.")
                    .setContentIntent(open).setAutoCancel(true).build());
                p.edit().putString("sent",today).apply();
                return;
            }
        }catch(RuntimeException e){Log.w("SSTCampo","Falha ao processar lembretes",e);}
    }
    @Override public boolean onStartJob(JobParameters job){check(this);return false;}
    @Override public boolean onStopJob(JobParameters job){return false;}
}
