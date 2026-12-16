package br.com.sstpessoal;

import android.content.*;
import android.database.Cursor;
import android.database.sqlite.*;
import java.util.ArrayList;
import java.util.List;

final class Store extends SQLiteOpenHelper {
    record Work(long id, String name) {}
    record Entry(long id, String kind, String day, String title, String body, boolean done) {}
    Store(Context context) { super(context, "sst_pessoal.db", null, 2); }
    @Override public void onConfigure(SQLiteDatabase db) { db.setForeignKeyConstraintsEnabled(true); }
    @Override public void onCreate(SQLiteDatabase db) {
        db.execSQL("CREATE TABLE works(id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE)");
        db.execSQL("CREATE TABLE entries(id INTEGER PRIMARY KEY, work_id INTEGER NOT NULL REFERENCES works(id), kind TEXT NOT NULL CHECK(kind IN ('agenda','diario','nota')), day TEXT NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL DEFAULT '', done INTEGER NOT NULL DEFAULT 0 CHECK(done IN (0,1)), updated_at INTEGER NOT NULL)");
        db.execSQL("CREATE INDEX entries_lookup ON entries(work_id,kind,day)");
        db.execSQL("CREATE TABLE routine(work_id INTEGER NOT NULL REFERENCES works(id), day TEXT NOT NULL, item TEXT NOT NULL, checked INTEGER NOT NULL CHECK(checked IN (0,1)), PRIMARY KEY(work_id,day,item))");
        createOperations(db);
    }
    private void createOperations(SQLiteDatabase db) {
        db.execSQL("CREATE TABLE operations(id INTEGER PRIMARY KEY, work_id INTEGER NOT NULL REFERENCES works(id), kind TEXT NOT NULL, day TEXT NOT NULL, title TEXT NOT NULL, data TEXT NOT NULL, updated_at INTEGER NOT NULL)");
        db.execSQL("CREATE INDEX operations_lookup ON operations(work_id,kind,day)");
        db.execSQL("CREATE TABLE learning(key TEXT PRIMARY KEY, done INTEGER NOT NULL DEFAULT 0, favorite INTEGER NOT NULL DEFAULT 0)");
    }
    @Override public void onUpgrade(SQLiteDatabase db,int oldVersion,int newVersion) {
        if(oldVersion<2)createOperations(db);
    }
    record Operation(long id,String kind,String day,String title,String data){}
    long saveOperation(long id,long work,String kind,String day,String title,String data){
        ContentValues v=new ContentValues();v.put("work_id",work);v.put("kind",kind);v.put("day",day);v.put("title",title);v.put("data",data);v.put("updated_at",System.currentTimeMillis());
        if(id==0)return getWritableDatabase().insertOrThrow("operations",null,v);
        if(getWritableDatabase().update("operations",v,"id=? AND work_id=? AND kind=?",new String[]{""+id,""+work,kind})!=1)throw new IllegalStateException("Registro indisponível");
        return id;
    }
    List<Operation> operations(long work,String kind){
        List<Operation> out=new ArrayList<>();
        String where=kind==null?"work_id=?":"work_id=? AND kind=?";
        String[] args=kind==null?new String[]{""+work}:new String[]{""+work,kind};
        try(Cursor c=getReadableDatabase().query("operations",new String[]{"id","kind","day","title","data"},where,args,null,null,"day DESC,id DESC")){
            while(c.moveToNext())out.add(new Operation(c.getLong(0),c.getString(1),c.getString(2),c.getString(3),c.getString(4)));
        }return out;
    }
    void deleteOperation(long work,long id){getWritableDatabase().delete("operations","work_id=? AND id=?",new String[]{""+work,""+id});}
    boolean learning(String key,String column){
        if(!column.equals("done")&&!column.equals("favorite"))throw new IllegalArgumentException();
        try(Cursor c=getReadableDatabase().query("learning",new String[]{column},"key=?",new String[]{key},null,null,null)){return c.moveToFirst()&&c.getInt(0)==1;}
    }
    void learning(String key,String column,boolean value){
        if(!column.equals("done")&&!column.equals("favorite"))throw new IllegalArgumentException();
        SQLiteDatabase db=getWritableDatabase();ContentValues seed=new ContentValues();seed.put("key",key);db.insertWithOnConflict("learning",null,seed,SQLiteDatabase.CONFLICT_IGNORE);
        ContentValues v=new ContentValues();v.put(column,value?1:0);db.update("learning",v,"key=?",new String[]{key});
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
