package br.com.sstpessoal;

import android.content.*;
import android.database.Cursor;
import android.database.sqlite.*;
import java.util.ArrayList;
import java.util.List;

final class Store extends SQLiteOpenHelper {
    record Work(long id, String name) {}
    record Entry(long id, String kind, String day, String title, String body, boolean done) {}
    Store(Context context) { super(context, "sst_pessoal.db", null, 1); }
    @Override public void onConfigure(SQLiteDatabase db) { db.setForeignKeyConstraintsEnabled(true); }
    @Override public void onCreate(SQLiteDatabase db) {
        db.execSQL("CREATE TABLE works(id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE)");
        db.execSQL("CREATE TABLE entries(id INTEGER PRIMARY KEY, work_id INTEGER NOT NULL REFERENCES works(id), kind TEXT NOT NULL CHECK(kind IN ('agenda','diario','nota')), day TEXT NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL DEFAULT '', done INTEGER NOT NULL DEFAULT 0 CHECK(done IN (0,1)), updated_at INTEGER NOT NULL)");
        db.execSQL("CREATE INDEX entries_lookup ON entries(work_id,kind,day)");
        db.execSQL("CREATE TABLE routine(work_id INTEGER NOT NULL REFERENCES works(id), day TEXT NOT NULL, item TEXT NOT NULL, checked INTEGER NOT NULL CHECK(checked IN (0,1)), PRIMARY KEY(work_id,day,item))");
    }
    @Override public void onUpgrade(SQLiteDatabase db,int oldVersion,int newVersion) {
        throw new IllegalStateException("Migração não implementada: "+oldVersion+" -> "+newVersion);
    }
    long addWork(String name) {
        ContentValues v=new ContentValues(); v.put("name",name);
        return getWritableDatabase().insertOrThrow("works",null,v);
    }
    List<Work> works() {
        List<Work> out=new ArrayList<>();
        try(Cursor c=getReadableDatabase().query("works",new String[]{"id","name"},null,null,null,null,"name COLLATE NOCASE")) {
            while(c.moveToNext()) out.add(new Work(c.getLong(0),c.getString(1)));
        }
        return out;
    }
    long saveEntry(long id,long work,String kind,String day,String title,String body,boolean done) {
        ContentValues v=new ContentValues(); v.put("work_id",work);v.put("kind",kind);v.put("day",day);
        v.put("title",title);v.put("body",body);v.put("done",done?1:0);v.put("updated_at",System.currentTimeMillis());
        if(id==0) return getWritableDatabase().insertOrThrow("entries",null,v);
        int n=getWritableDatabase().update("entries",v,"id=? AND work_id=? AND kind=?",new String[]{""+id,""+work,kind});
        if(n!=1) throw new IllegalStateException("Registro não encontrado");
        return id;
    }
    List<Entry> entries(long work,String kind) {
        List<Entry> out=new ArrayList<>();
        try(Cursor c=getReadableDatabase().query("entries",new String[]{"id","kind","day","title","body","done"},"work_id=? AND kind=?",new String[]{""+work,kind},null,null,"day DESC,id DESC")){
            while(c.moveToNext())out.add(new Entry(c.getLong(0),c.getString(1),c.getString(2),c.getString(3),c.getString(4),c.getInt(5)==1));
        }
        return out;
    }
    void deleteEntry(long work,long id) {getWritableDatabase().delete("entries","work_id=? AND id=?",new String[]{""+work,""+id});}
    boolean checked(long work,String day,String item) {
        try(Cursor c=getReadableDatabase().query("routine",new String[]{"checked"},"work_id=? AND day=? AND item=?",new String[]{""+work,day,item},null,null,null)){
            return c.moveToFirst()&&c.getInt(0)==1;
        }
    }
    void setChecked(long work,String day,String item,boolean checked){
        ContentValues v=new ContentValues();v.put("work_id",work);v.put("day",day);v.put("item",item);v.put("checked",checked?1:0);
        getWritableDatabase().insertWithOnConflict("routine",null,v,SQLiteDatabase.CONFLICT_REPLACE);
    }
}
