package br.com.sstpessoal;

import android.app.*;
import android.content.*;
import android.graphics.*;
import android.graphics.pdf.PdfDocument;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.widget.*;
import android.text.Editable;
import android.text.TextWatcher;
import java.io.*;
import java.time.LocalDate;
import java.util.*;
import org.json.*;

final class Operations {
    private final MainActivity a;
    private final Store db;
    private Form active;
    private Store.Operation export;
    
    private String exportName;
    private static final int PICK_PHOTO=710, SAVE_PDF=711;
    private static final String[] STATES={"Não verificado","Conforme","Irregular","Não aplicável"};
    Operations(MainActivity activity){a=activity;db=a.store;}
    private String name(String k){switch(k){
        case "dds":return "DDS";case "inspection":return "Inspeções";case "issue":return "Não conformidades";
        case "worker":return "Trabalhadores";case "aso":return "Controle de ASOs";case "training":return "Treinamentos e NRs";
        case "documents":return "Documentos";default:return k;
    }}
    private void note(String s){a.add(a.content,a.text(s,14,a.muted(),false),12);}
    private void route(String icon,String title,String desc,String page){a.actionRow(icon,title,desc,()->a.go(page),false);}
    private void heading(String tag,String title,String detail){TextView t=a.text(tag,11,a.accent(),true);t.setLetterSpacing(.12f);a.add(a.content,t,6);a.add(a.content,a.text(title,29,a.ink(),true),6);note(detail);}
    void render(String page){
        switch(page){
            case "field":
                heading("OPERAÇÕES INDUSTRIAIS","Central de campo","Inspecione, documente e consulte orientações relacionadas à atividade.");
                route("routine","Inspeções de segurança","Checklists com resultados e observações","inspection");
                route("field","DDS Industrial","Temas e registro de apresentações","dds");
                route("management","Não conformidades","Evidências e acompanhamento","issue");
                a.section("Atividades de campo");topics("lesson","");break;
            case "management":
                heading("CONTROLE OPERACIONAL","Gestão","Registros separados por obra. Use somente com autorização da empresa.");
                if(a.workName()!=null){int expired=0,soon=0,unknown=0;LocalDate now=LocalDate.now();
                    for(Store.Operation o:db.operations(a.work,null))if(o.kind().equals("aso")||o.kind().equals("training")){String due=json(o.data()).optString("due");try{LocalDate d=LocalDate.parse(due);if(d.isBefore(now))expired++;else if(!d.isAfter(now.plusDays(30)))soon++;}catch(Exception ex){unknown++;}}
                    note(expired+" vencido(s)  •  "+soon+" a vencer em 30 dias  •  "+unknown+" sem prazo informado");
                }
                route("works","Trabalhadores","Cadastro básico para documentos e DDS","worker");
                route("routine","ASOs","Acompanhamento administrativo, sem dados clínicos","aso");
                route("academy","Treinamentos e NRs","Controle de datas e certificados","training");
                route("management","Histórico da obra","DDS, inspeções, pendências e documentos","history");
                route("diario","Diário profissional","Registros operacionais integrados","diario");break;
            case "academy":
                heading("DESENVOLVIMENTO PROFISSIONAL","Academia SST","Estude de forma independente ou durante uma inspeção.");
                int n=0;for(Knowledge.Topic t:Knowledge.topics)if(db.learning(t.title(),"done"))n++;
                note(n+" de "+Knowledge.topics.length+" conteúdos iniciais concluídos");
                route("academy","Normas regulamentadoras","Referências e acesso ao texto oficial","norms");
                route("shield","Favoritos","Conteúdos salvos para consulta","favorites");
                a.actionRow("academy","Dicionário técnico","Siglas e conceitos de SST",this::dictionary,false);
                a.actionRow("shield","Limites profissionais e emergências","Atribuições, comunicação e apoio especializado",this::limits,false);
                a.section("Trilhas industriais");topics("lesson","");break;
            case "more":
                heading("ESPAÇO PESSOAL","Ferramentas","Organize sua rotina e suas preferências.");
                route("agenda","Agenda","Compromissos e vencimentos integrados","agenda");
                route("works","Minhas obras","Cadastro e seleção","works");
                route("routine","Rotina diária","Acompanhe o expediente","routine");
                route("diario","Diário profissional","Histórico por obra","diario");
                route("nota","Anotações rápidas","Observações pessoais","nota");
                route("management","Modelos de documentos","Registros auxiliares e exportação","documents");
                route("settings","Configurações","Aparência e informações de segurança","settings");break;
            case "search":
                heading("CONSULTA RÁPIDA","Pesquisar","Busque nas atividades e DDS da biblioteca inicial.");
                EditText q=field("Pesquisar assunto, risco ou NR","");
                a.add(a.content,q,10);LinearLayout results=a.col();a.add(a.content,results,0);
                Runnable refresh=()->{results.removeAllViews();String term=q.getText().toString().trim().toLowerCase(Locale.ROOT);int found=0;for(Knowledge.Topic t:Knowledge.topics)if(match(t,term)){found++;a.add(results,a.button(t.title()+" · "+t.category(),()->topic(t,false)),4);a.add(results,a.button("DDS: "+t.title(),()->topic(t,true)),8);}for(String[] nr:Knowledge.norms)if((nr[0]+" "+nr[1]).toLowerCase(Locale.ROOT).contains(term)){found++;a.add(results,a.button(nr[0]+" · "+nr[1],()->norm(nr)),5);}if(found==0)a.add(results,a.text("Nenhum resultado nesta biblioteca.",14,a.muted(),false),0);};
                q.addTextChangedListener(new TextWatcher(){public void beforeTextChanged(CharSequence s,int st,int c,int af){} public void onTextChanged(CharSequence s,int st,int b,int c){refresh.run();}public void afterTextChanged(Editable e){}});refresh.run();break;
            case "favorites":
                heading("CONSULTA PESSOAL","Favoritos","Atividades marcadas para acesso rápido.");topics("favorite","");break;
            case "norms":
                heading("REFERÊNCIAS","Normas regulamentadoras","Índice inicial offline. Texto integral disponível no portal oficial; a biblioteca integral offline ainda não foi incorporada.");
                for(String[] nr:Knowledge.norms)a.actionRow("academy",nr[0],nr[1],()->norm(nr),false);break;
            case "dds":
                heading("DIÁLOGO DIÁRIO DE SEGURANÇA","DDS Industrial","Biblioteca inicial: "+Knowledge.topics.length+" temas. Consulte, apresente e registre.");
                a.add(a.content,a.button("+ Registrar DDS próprio",()->start("dds",null,null)),12);
                a.section("Biblioteca de temas");topics("dds","");a.section("Histórico da obra");history("dds");break;
            case "inspection":
                heading("PREVENÇÃO EM CAMPO","Inspeções","Selecione uma atividade para abrir seu checklist. Conteúdo inicial sujeito a revisão.");
                for(Knowledge.Topic t:Knowledge.topics)a.actionRow("routine",t.title(),t.category(),()->start("inspection",null,t),false);
                a.add(a.content,a.button("+ Checklist personalizado",()->start("inspection",null,null)),8);a.section("Inspeções registradas");history("inspection");break;
            case "history":
                heading("REGISTROS OPERACIONAIS","Histórico da obra","Consulte e edite os registros vinculados à obra selecionada.");history(null);break;
            default:
                heading("GESTÃO POR OBRA",name(page),page.equals("aso")?"Registre apenas identificador, datas e informações administrativas necessárias. Não registre diagnósticos, prontuários ou dados clínicos.":page.equals("training")?"Controle validade conforme documentação e requisitos aplicáveis. Não presume autorização de trabalho.":"Cadastre, acompanhe e exporte seus registros.");
                a.add(a.content,a.button("+ Novo registro",()->start(page,null,null)),12);history(page);
        }
    }
    private void dictionary(){
        String[] terms={"APR — Análise preliminar de risco: ferramenta para identificar perigos e medidas antes do serviço.","PT — Permissão de trabalho: documento de autorização conforme requisitos e procedimento aplicáveis.","PGR — Programa de gerenciamento de riscos: instrumento de gestão dos riscos ocupacionais.","GRO — Gerenciamento de riscos ocupacionais.","ASO — Atestado de Saúde Ocupacional: documento emitido no contexto do PCMSO.","PCMSO — Programa de Controle Médico de Saúde Ocupacional.","DDS — Diálogo Diário de Segurança: conversa preventiva, não substitui treinamento obrigatório.","EPI — Equipamento de proteção individual.","EPC — Equipamento de proteção coletiva.","CA — Certificado de Aprovação de EPI.","LOTO — Bloqueio e etiquetagem de fontes de energia.","Evidência — Registro objetivo de uma condição observada; não comprova isoladamente conformidade."};
        new AlertDialog.Builder(a,a.bg()==Color.BLACK?android.R.style.Theme_Material_Dialog_Alert:android.R.style.Theme_Material_Light_Dialog_Alert).setTitle("Dicionário técnico").setItems(terms,(d,w)->new AlertDialog.Builder(a,a.bg()==Color.BLACK?android.R.style.Theme_Material_Dialog_Alert:android.R.style.Theme_Material_Light_Dialog_Alert).setTitle("Conceito").setMessage(terms[w]).setPositiveButton("Fechar",null).show()).setNegativeButton("Fechar",null).show();
    }
    private void limits(){
        String text="OBSERVAR E COMUNICAR\nIdentifique condições observáveis, confira documentação aplicável, oriente dentro das suas atribuições e registre fatos.\n\nLIMITES\nNão valide cálculo estrutural, ancoragem, dimensionamento, exposição ocupacional ou aptidão médica sem competência e atribuição específicas. Não presuma que ser TST autoriza a ministrar qualquer treinamento. Confirme requisitos legais e da empresa.\n\nEMERGÊNCIA\nNão entre em áreas perigosas nem improvise resgate. Acione o plano local, equipe competente e serviço de emergência (193 Bombeiros; 192 SAMU, conforme situação). Informe localização e condição observada.\n\nMaterial inicial de apoio, não substitui legislação nem procedimentos.";
        new AlertDialog.Builder(a,a.bg()==Color.BLACK?android.R.style.Theme_Material_Dialog_Alert:android.R.style.Theme_Material_Light_Dialog_Alert).setTitle("Atuação profissional").setMessage(text).setPositiveButton("Fechar",null).show();
    }
    private boolean match(Knowledge.Topic t,String term){return (t.title()+" "+t.category()+" "+Knowledge.lesson(t)).toLowerCase(Locale.ROOT).contains(term);}
    private void topics(String mode,String query){int found=0;for(Knowledge.Topic t:Knowledge.topics){if(mode.equals("favorite")&&!db.learning(t.title(),"favorite"))continue;if(!match(t,query))continue;found++;String status=db.learning(t.title(),"done")?" • Estudado":"";a.actionRow(mode.equals("dds")?"field":"academy",t.title(),t.category()+status,()->topic(t,mode.equals("dds")),false);}if(found==0)note("Nenhum conteúdo salvo.");}
    private void norm(String[] nr){
        new AlertDialog.Builder(a,a.bg()==Color.BLACK?android.R.style.Theme_Material_Dialog_Alert:android.R.style.Theme_Material_Light_Dialog_Alert).setTitle(nr[0]).setMessage(nr[1]+"\n\nConsulte a versão vigente no Ministério do Trabalho e Emprego. O índice não substitui o texto oficial.").setNegativeButton("Fechar",null).setPositiveButton("Portal oficial",(d,w)->{try{a.startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(Knowledge.OFFICIAL)));}catch(Exception e){toast("Não foi possível abrir o portal.");}}).show();
    }
    private void topic(Knowledge.Topic t,boolean dds){
        LinearLayout p=a.col();p.setPadding(a.dp(20),a.dp(12),a.dp(20),a.dp(16));
        a.add(p,a.text(dds?Knowledge.dds(t):Knowledge.lesson(t),16,a.ink(),false),14);
        a.add(p,a.text("Material educativo inicial, não validado para substituir normas, procedimentos ou avaliações da empresa.",13,a.muted(),false),12);
        CheckBox favorite=new CheckBox(new ContextThemeWrapper(a,a.bg()==Color.BLACK?android.R.style.Theme_Material:android.R.style.Theme_Material_Light));favorite.setText("Salvar nos favoritos");favorite.setTextColor(a.ink());favorite.setChecked(db.learning(t.title(),"favorite"));favorite.setOnCheckedChangeListener((v,on)->db.learning(t.title(),"favorite",on));a.add(p,favorite,5);
        if(!dds){CheckBox studied=new CheckBox(a);studied.setText("Marcar como estudado");studied.setTextColor(a.ink());studied.setChecked(db.learning(t.title(),"done"));studied.setOnCheckedChangeListener((v,on)->db.learning(t.title(),"done",on));a.add(p,studied,8);
            a.add(p,a.text("Questão prática",18,a.ink(),true),5);a.add(p,a.text(t.question(),15,a.ink(),false),8);
            TextView explanation=a.text(t.action()+"\n"+t.limit(),15,a.ink(),false);explanation.setVisibility(View.GONE);a.add(p,a.button("Conferir orientação",()->explanation.setVisibility(View.VISIBLE)),8);a.add(p,a.button("Praticar decisão em campo",()->caseStudy(t)),8);a.add(p,explanation,8);}
        ScrollView scroll=new ScrollView(a);scroll.addView(p);
        AlertDialog dialog=new AlertDialog.Builder(a,a.bg()==Color.BLACK?android.R.style.Theme_Material_Dialog_Alert:android.R.style.Theme_Material_Light_Dialog_Alert).setTitle(t.title()).setView(scroll).setNegativeButton("Fechar",(d,w)->a.render()).setPositiveButton(dds?"Registrar DDS":"Iniciar inspeção",(d,w)->start(dds?"dds":"inspection",null,t)).create();dialog.show();
    }
    private void caseStudy(Knowledge.Topic t){
        String[] options={t.action(),"Registrar somente uma foto e deixar a exposição continuar, sem comunicar ninguém.","Assumir a autorização e validar a operação sem consultar o responsável."};
        java.util.List<String> choices=new java.util.ArrayList<>(java.util.Arrays.asList(options));java.util.Collections.shuffle(choices);
        new AlertDialog.Builder(a,a.bg()==Color.BLACK?android.R.style.Theme_Material_Dialog_Alert:android.R.style.Theme_Material_Light_Dialog_Alert).setTitle("Caso prático: "+t.title()).setItems(choices.toArray(new String[0]),(d,w)->{
            boolean ok=choices.get(w).equals(options[0]);new AlertDialog.Builder(a,a.bg()==Color.BLACK?android.R.style.Theme_Material_Dialog_Alert:android.R.style.Theme_Material_Light_Dialog_Alert).setTitle(ok?"Conduta adequada":"Reveja a conduta").setMessage(t.context()+"\n\n"+t.action()+"\n\n"+t.limit()).setPositiveButton("Entendi",null).show();
        }).setNegativeButton("Voltar",null).show();
    }
    private JSONObject json(String s){try{return new JSONObject(s);}catch(Exception e){return new JSONObject();}}
    private void put(JSONObject j,String key,Object v){try{j.put(key,v);}catch(JSONException e){throw new IllegalStateException(e);}}
    private String pretty(String date){try{return a.dayLabel(LocalDate.parse(date));}catch(Exception e){return date;}}
    private String summary(Store.Operation o){JSONObject j=json(o.data());String s=pretty(o.day());if(o.kind().equals("aso")||o.kind().equals("training")){String due=j.optString("due");s+=" • "+(due.isEmpty()?"Prazo não informado":"Vencimento: "+pretty(due));}if(o.kind().equals("issue"))s+=" • "+j.optString("state","Aberta");if(o.kind().equals("dds"))s+=" • "+(j.optJSONArray("people")==null?0:j.optJSONArray("people").length())+" participante(s)";return s;}
    private void history(String k){if(a.workName()==null){note("Selecione uma obra para visualizar registros.");a.add(a.content,a.button("Selecionar obra",()->a.go("works")),8);return;}List<Store.Operation> list=db.operations(a.work,k);if(list.isEmpty()){note("Nenhum registro nesta obra.");return;}for(Store.Operation o:list)a.actionRow("management",o.title(),name(o.kind())+" • "+summary(o),()->details(o),false);}
    void integrated(String kind){
        List<Store.Operation> list=db.operations(a.work,null);boolean shown=false;
        for(Store.Operation o:list){JSONObject j=json(o.data());boolean relevant=kind.equals("diario")&&(o.kind().equals("dds")||o.kind().equals("inspection")||o.kind().equals("issue")||o.kind().equals("documents"))||kind.equals("agenda")&&((o.kind().equals("issue")&&!j.optString("state").equals("Resolvida"))||((o.kind().equals("aso")||o.kind().equals("training"))&&!j.optString("due").isEmpty()));
            if(relevant&&kind.equals("agenda")&&a.agendaFilter!=null){
                String date=j.optString("due");if(date.isEmpty())date=o.day();
                relevant=date.equals(a.agendaFilter.toString());
            }
            if(relevant){if(!shown){a.section("Registros integrados");shown=true;}a.actionRow("management",o.title(),name(o.kind())+" • "+summary(o),()->details(o),false);}}
        if(shown)a.section("Registros pessoais");
    }
    private void details(Store.Operation o){
        long work=a.work;JSONObject j=json(o.data());LinearLayout p=a.col();p.setPadding(a.dp(20),a.dp(10),a.dp(20),a.dp(14));
        a.add(p,a.text(summary(o)+"\n\n"+reportText(o),15,a.ink(),false),8);
        JSONArray photos=j.optJSONArray("photos");if(photos!=null)for(int i=0;i<photos.length();i++)preview(p,photos.optString(i));
        JSONArray people=j.optJSONArray("people");if(people!=null)for(int i=0;i<people.length();i++){JSONObject person=people.optJSONObject(i);if(person!=null){a.add(p,a.text(person.optString("name"),15,a.ink(),true),4);preview(p,person.optString("sign"));}}
        a.add(p,a.button("Exportar relatório PDF",()->export(o)),8);
        a.add(p,a.button("Editar registro",()->{if(detailDialog!=null)detailDialog.dismiss();start(o.kind(),o,null);}),8);
        if(o.kind().equals("inspection"))a.add(p,a.button("Registrar irregularidade desta inspeção",()->{if(detailDialog!=null)detailDialog.dismiss();startLinkedIssue(o);}),8);
        a.add(p,a.button("Excluir registro",()->new AlertDialog.Builder(a,a.bg()==Color.BLACK?android.R.style.Theme_Material_Dialog_Alert:android.R.style.Theme_Material_Light_Dialog_Alert).setTitle("Excluir definitivamente?").setMessage("O registro deixará o histórico integrado.").setNegativeButton("Cancelar",null).setPositiveButton("Excluir",(d,w)->{db.deleteOperation(work,o.id());cleanup(j);if(detailDialog!=null)detailDialog.dismiss();a.render();}).show()),0);
        ScrollView s=new ScrollView(a);s.addView(p);detailDialog=new AlertDialog.Builder(a,a.bg()==Color.BLACK?android.R.style.Theme_Material_Dialog_Alert:android.R.style.Theme_Material_Light_Dialog_Alert).setTitle(o.title()).setView(s).setNegativeButton("Fechar",null).create();detailDialog.show();
    }
    private AlertDialog detailDialog;
    private void startLinkedIssue(Store.Operation o){new AlertDialog.Builder(a,a.bg()==Color.BLACK?android.R.style.Theme_Material_Dialog_Alert:android.R.style.Theme_Material_Light_Dialog_Alert).setTitle("Registro vinculado").setMessage("Use informações autorizadas e não entre em áreas de risco para coletar evidências.").setNegativeButton("Cancelar",null).setPositiveButton("Continuar",(d,w)->{form("issue",null,null);if(active!=null){active.title.setText("Irregularidade: "+o.title());active.source=o.id();}}).show();}
    private void start(String k,Store.Operation old,Knowledge.Topic t){
        if(!a.needWork())return;
        if(old==null&&(k.equals("worker")||k.equals("aso")||k.equals("training")||k.equals("dds")||k.equals("inspection")||k.equals("issue"))){
            new AlertDialog.Builder(a,a.bg()==Color.BLACK?android.R.style.Theme_Material_Dialog_Alert:android.R.style.Theme_Material_Light_Dialog_Alert).setTitle("Uso autorizado").setMessage("Registre informações de terceiros somente com autorização da empresa e base adequada. Esta versão de desenvolvimento não possui criptografia própria nem backup protegido. Use dados de teste ou registros pessoais sem identificação até a segurança ser validada.").setNegativeButton("Cancelar",null).setPositiveButton("Entendi, continuar",(d,w)->form(k,old,t)).show();
        }else form(k,old,t);
    }
    private EditText field(String hint,String value){EditText e=new EditText(new ContextThemeWrapper(a,a.bg()==Color.BLACK?android.R.style.Theme_Material:android.R.style.Theme_Material_Light));e.setHint(hint);e.setText(value);e.setTextColor(a.ink());e.setHintTextColor(a.muted());e.setTextSize(15);e.setPadding(a.dp(8),a.dp(10),a.dp(8),a.dp(10));return e;}
    private EditText input(LinearLayout p,String label,String value,boolean multiline){a.add(p,a.text(label,13,a.muted(),true),2);EditText e=field(label,value);if(multiline){e.setMinLines(3);e.setGravity(Gravity.TOP);}else e.setSingleLine(true);a.add(p,e,12);return e;}
    private TextView date(LinearLayout p,String label,String initial,boolean nullable){
        a.add(p,a.text(label,13,a.muted(),true),3);TextView t=a.text(initial.isEmpty()?"Selecionar data":pretty(initial),16,a.ink(),true);t.setTag(initial);t.setPadding(a.dp(12),a.dp(14),a.dp(12),a.dp(14));a.clickable(t,a.outlined(a.surface(),12,a.line()),()->{LocalDate d;try{d=LocalDate.parse((String)t.getTag());}catch(Exception ex){d=LocalDate.now();}
            new DatePickerDialog(a,(v,y,m,day)->{LocalDate chosen=LocalDate.of(y,m+1,day);t.setTag(chosen.toString());t.setText(pretty(chosen.toString()));},d.getYear(),d.getMonthValue()-1,d.getDayOfMonth()).show();},false);a.add(p,t,6);
        if(nullable)a.add(p,a.button("Sem data definida",()->{t.setTag("");t.setText("Sem data definida");}),9);return t;
    }
    private final class Form {
        String kind;long id,work,source;JSONObject old;EditText title,body,extra;TextView day,due;Spinner state,worker;List<Store.Operation> workers;
        JSONArray photos=new JSONArray(),people=new JSONArray();List<Spinner> checks=new ArrayList<>();List<String> items=new ArrayList<>();LinearLayout attachments,participants;AlertDialog dialog;
        List<String> created=new ArrayList<>();boolean saved;
    }
    private void form(String k,Store.Operation old,Knowledge.Topic t){
        Form f=new Form();f.kind=k;f.id=old==null?0:old.id();f.work=a.work;f.old=old==null?new JSONObject():json(old.data());f.source=f.old.optLong("source",0);active=f;
        LinearLayout p=a.col();p.setPadding(a.dp(20),a.dp(12),a.dp(20),a.dp(16));
        f.title=input(p,k.equals("worker")?"Nome ou identificador":k.equals("dds")?"Tema":k.equals("training")?"Capacitação / NR":"Título",old!=null?old.title():t==null?"":t.title(),false);
        f.day=date(p,k.equals("aso")||k.equals("training")?"Data do documento":"Data do registro",old==null?a.today():old.day(),false);
        if(k.equals("worker"))f.extra=input(p,"Função / setor",f.old.optString("extra"),false);
        if(k.equals("aso")||k.equals("training")){
            f.workers=db.operations(f.work,"worker");if(f.workers.isEmpty()){a.add(p,a.text("Cadastre o trabalhador antes de vincular o documento.",14,a.muted(),false),8);}
            List<String> labels=new ArrayList<>();labels.add("Selecionar trabalhador");int selected=0;for(int i=0;i<f.workers.size();i++){Store.Operation w=f.workers.get(i);labels.add(w.title());if(w.id()==f.old.optLong("worker_id"))selected=i+1;}
            a.add(p,a.text("Trabalhador",13,a.muted(),true),3);f.worker=spinner(labels.toArray(new String[0]),selected);a.add(p,f.worker,12);f.due=date(p,"Vencimento informado pela empresa / documento",f.old.optString("due"),true);
            f.extra=input(p,"Identificação administrativa do documento",f.old.optString("extra"),false);
        }
        if(k.equals("dds"))f.extra=input(p,"Responsável e horário / duração",f.old.optString("extra"),false);
        if(k.equals("issue")){
            f.extra=input(p,"Local e responsável comunicado",f.old.optString("extra"),false);f.due=date(p,"Prazo acordado",f.old.optString("due"),true);String[] states={"Aberta","Comunicada","Em tratamento","Resolvida"};f.state=spinner(states,Math.max(0,Arrays.asList(states).indexOf(f.old.optString("state"))));a.add(p,f.state,12);
        }
        if(k.equals("inspection")){
            LinearLayout checklist=a.col();a.add(p,checklist,6);
            JSONArray saved=f.old.optJSONArray("checks");if(saved!=null){for(int i=0;i<saved.length();i++){JSONObject c=saved.optJSONObject(i);if(c!=null){f.items.add(c.optString("item"));check(checklist,f,c.optString("item"),c.optString("state"));}}}else if(t!=null){for(String raw:t.observe().split(";")){String item=raw.trim();if(!item.isEmpty()){f.items.add(item);check(checklist,f,item,STATES[0]);}}}
            a.add(p,a.button("+ Adicionar item de verificação",()->{
                EditText e=field("O que deve ser verificado?","");AlertDialog d=new AlertDialog.Builder(a,a.bg()==Color.BLACK?android.R.style.Theme_Material_Dialog_Alert:android.R.style.Theme_Material_Light_Dialog_Alert).setTitle("Novo item").setView(e).setNegativeButton("Cancelar",null).setPositiveButton("Adicionar",null).create();
                d.setOnShowListener(x->d.getButton(-1).setOnClickListener(v->{String item=e.getText().toString().trim();if(item.isEmpty()){e.setError("Informe o item");return;}f.items.add(item);check(checklist,f,item,STATES[0]);d.dismiss();}));d.show();
            }),8);
            if(t!=null)a.add(p,a.button("Entender riscos e limites desta atividade",()->new AlertDialog.Builder(a,a.bg()==Color.BLACK?android.R.style.Theme_Material_Dialog_Alert:android.R.style.Theme_Material_Light_Dialog_Alert).setTitle("Aprendizado em campo").setMessage(Knowledge.lesson(t)).setPositiveButton("Voltar ao checklist",null).show()),8);
        }
        if(k.equals("documents")){
            a.add(p,a.text("Modelo auxiliar — não equivale a APR/PT aprovada. Preencha conforme procedimento oficial.",13,a.muted(),false),8);
            if(old==null)a.add(p,a.button("Inserir estrutura de relatório / APR",()->{if(f.body!=null&&f.body.getText().length()==0)f.body.setText("Atividade e local:\nPerigos identificados:\nMedidas previstas:\nResponsáveis:\nComunicações:\nPendências:\n");}),8);
        }
        f.body=input(p,k.equals("aso")?"Observação administrativa (sem conteúdo clínico)":k.equals("dds")?"Conteúdo apresentado / observações":"Descrição e observações",f.old.optString("body",t!=null&&k.equals("dds")?Knowledge.dds(t):""),true);
        if(k.equals("dds")){
            JSONArray oldPeople=f.old.optJSONArray("people");if(oldPeople!=null)f.people=oldPeople;
            a.add(p,a.text("Participantes e assinaturas",17,a.ink(),true),6);
            f.participants=a.col();a.add(p,f.participants,5);refreshPeople(f);
            a.add(p,a.button("+ Adicionar participante e assinatura",()->participant(f)),8);
        }
        if(k.equals("dds")||k.equals("inspection")||k.equals("issue")||k.equals("documents")){
            JSONArray oldPhotos=f.old.optJSONArray("photos");if(oldPhotos!=null)f.photos=oldPhotos;
            a.add(p,a.text("Evidências fotográficas",17,a.ink(),true),6);f.attachments=a.col();a.add(p,f.attachments,5);refreshPhotos(f);
            a.add(p,a.button("+ Selecionar foto",()->{if(f.photos.length()>=8){toast("Limite de 8 fotos por registro nesta versão.");return;}try{Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);i.setType("image/*");i.addCategory(Intent.CATEGORY_OPENABLE);a.startActivityForResult(i,PICK_PHOTO);}catch(Exception e){toast("Seletor indisponível.");}}),8);
        }
        ScrollView scroll=new ScrollView(a);scroll.addView(p);
        f.dialog=new AlertDialog.Builder(a,a.bg()==Color.BLACK?android.R.style.Theme_Material_Dialog_Alert:android.R.style.Theme_Material_Light_Dialog_Alert).setTitle((old==null?"Novo · ":"Editar · ")+name(k)).setView(scroll).setNegativeButton("Cancelar",null).setPositiveButton("Salvar",null).create();
        f.dialog.setOnShowListener(d->f.dialog.getButton(-1).setOnClickListener(v->save(f)));
        f.dialog.setOnDismissListener(d->{if(!f.saved)for(String file:f.created)delete(file);if(active==f)active=null;});
        f.dialog.show();
    }
    private Spinner spinner(String[] items,int selected){Spinner s=new Spinner(a);ArrayAdapter<String> adapter=new ArrayAdapter<String>(a,android.R.layout.simple_spinner_item,items){
        @Override public View getView(int pos,View convert,android.view.ViewGroup parent){View v=super.getView(pos,convert,parent);if(v instanceof TextView)((TextView)v).setTextColor(a.ink());return v;}
    };adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);s.setAdapter(adapter);s.setSelection(selected);return s;}
    private void check(LinearLayout p,Form f,String label,String state){a.add(p,a.text(label,15,a.ink(),true),4);Spinner s=spinner(STATES,Math.max(0,Arrays.asList(STATES).indexOf(state)));f.checks.add(s);a.add(p,s,10);}
    private void save(Form f){
        String title=f.title.getText().toString().trim();if(title.isEmpty()){f.title.setError("Informe um título");return;}
        JSONObject j=new JSONObject();put(j,"body",f.body.getText().toString());put(j,"source",f.source);
        if(f.extra!=null)put(j,"extra",f.extra.getText().toString());
        if(f.due!=null)put(j,"due",f.due.getTag().toString());
        if(f.worker!=null){int pos=f.worker.getSelectedItemPosition();if(pos<=0){toast("Selecione um trabalhador.");return;}Store.Operation w=f.workers.get(pos-1);put(j,"worker_id",w.id());put(j,"worker",w.title());}
        if(f.state!=null)put(j,"state",f.state.getSelectedItem().toString());
        if(f.kind.equals("inspection")&&f.items.isEmpty()){toast("Adicione pelo menos um item de verificação.");return;}
        if(!f.items.isEmpty()){JSONArray checks=new JSONArray();for(int i=0;i<f.items.size();i++){JSONObject c=new JSONObject();put(c,"item",f.items.get(i));put(c,"state",f.checks.get(i).getSelectedItem().toString());checks.put(c);}put(j,"checks",checks);}
        if(f.kind.equals("dds"))put(j,"people",f.people);put(j,"photos",f.photos);
        try{db.saveOperation(f.id,f.work,f.kind,(String)f.day.getTag(),title,j.toString());f.saved=true;Set<String> kept=files(j);for(String file:files(f.old))if(!kept.contains(file))delete(file);for(String file:f.created)if(!kept.contains(file))delete(file);f.dialog.dismiss();a.render();toast("Registro salvo na obra.");}catch(Exception e){toast("Não foi possível salvar: "+e.getClass().getSimpleName());}
    }
    private void participant(Form f){
        LinearLayout p=a.col();p.setPadding(a.dp(18),a.dp(10),a.dp(18),a.dp(12));EditText person=input(p,"Nome / identificador do participante","",false);
        List<Store.Operation> workers=db.operations(f.work,"worker");if(!workers.isEmpty()){String[] labels=new String[workers.size()];for(int i=0;i<labels.length;i++)labels[i]=workers.get(i).title();a.add(p,a.button("Escolher trabalhador cadastrado",()->new AlertDialog.Builder(a,a.bg()==Color.BLACK?android.R.style.Theme_Material_Dialog_Alert:android.R.style.Theme_Material_Light_Dialog_Alert).setItems(labels,(d,w)->person.setText(labels[w])).show()),8);}
        a.add(p,a.text("Assinatura manuscrita de presença (não certificada)",13,a.muted(),false),5);Signature signature=new Signature();p.addView(signature,new LinearLayout.LayoutParams(-1,a.dp(150)));
        a.add(p,a.button("Limpar assinatura",signature::clear),5);ScrollView scroll=new ScrollView(a);scroll.addView(p);
        AlertDialog d=new AlertDialog.Builder(a,a.bg()==Color.BLACK?android.R.style.Theme_Material_Dialog_Alert:android.R.style.Theme_Material_Light_Dialog_Alert).setTitle("Participante").setView(scroll).setNegativeButton("Cancelar",null).setPositiveButton("Adicionar",null).create();
        d.setOnShowListener(x->d.getButton(-1).setOnClickListener(v->{String n=person.getText().toString().trim();if(n.isEmpty()){person.setError("Informe o participante");return;}if(!signature.drawn){toast("Solicite a assinatura do participante.");return;}try{String file=saveBitmap(signature.bitmap(),true);f.created.add(file);JSONObject item=new JSONObject();put(item,"name",n);put(item,"sign",file);f.people.put(item);refreshPeople(f);d.dismiss();}catch(Exception e){toast("Não foi possível salvar a assinatura.");}}));d.show();
    }
    private final class Signature extends View {
        Path path=new Path();Paint paint=new Paint(Paint.ANTI_ALIAS_FLAG);boolean drawn;
        Signature(){super(a);setBackgroundColor(Color.WHITE);paint.setColor(Color.BLACK);paint.setStyle(Paint.Style.STROKE);paint.setStrokeWidth(a.dp(2));paint.setStrokeCap(Paint.Cap.ROUND);paint.setStrokeJoin(Paint.Join.ROUND);}
        @Override protected void onDraw(Canvas c){c.drawColor(Color.WHITE);c.drawPath(path,paint);}
        @Override public boolean onTouchEvent(android.view.MotionEvent e){switch(e.getActionMasked()){case MotionEvent.ACTION_DOWN:getParent().requestDisallowInterceptTouchEvent(true);path.moveTo(e.getX(),e.getY());return true;case MotionEvent.ACTION_MOVE:path.lineTo(e.getX(),e.getY());drawn=true;invalidate();return true;case MotionEvent.ACTION_UP:case MotionEvent.ACTION_CANCEL:getParent().requestDisallowInterceptTouchEvent(false);return true;}return true;}
        void clear(){path.reset();drawn=false;invalidate();}
        Bitmap bitmap(){Bitmap b=Bitmap.createBitmap(Math.max(1,getWidth()),Math.max(1,getHeight()),Bitmap.Config.ARGB_8888);onDraw(new Canvas(b));return b;}
    }
    private void refreshPeople(Form f){f.participants.removeAllViews();for(int i=0;i<f.people.length();i++){final int index=i;JSONObject j=f.people.optJSONObject(i);if(j==null)continue;a.add(f.participants,a.text(j.optString("name"),15,a.ink(),true),3);preview(f.participants,j.optString("sign"));a.add(f.participants,a.button("Remover participante",()->{f.people.remove(index);refreshPeople(f);}),8);}}
    private void refreshPhotos(Form f){f.attachments.removeAllViews();for(int i=0;i<f.photos.length();i++){final int idx=i;preview(f.attachments,f.photos.optString(i));a.add(f.attachments,a.button("Remover foto",()->{f.photos.remove(idx);refreshPhotos(f);}),8);}}
    private File dir(){File d=new File(a.getFilesDir(),"evidence");d.mkdirs();return d;}
    private File file(String name){if(name==null||!name.matches("[a-f0-9-]+\\.(jpg|png)"))return null;return new File(dir(),name);}
    private void delete(String name){File f=file(name);if(f!=null)f.delete();}
    private Set<String> files(JSONObject j){Set<String> result=new HashSet<>();JSONArray photos=j.optJSONArray("photos");if(photos!=null)for(int i=0;i<photos.length();i++)result.add(photos.optString(i));JSONArray people=j.optJSONArray("people");if(people!=null)for(int i=0;i<people.length();i++){JSONObject p=people.optJSONObject(i);if(p!=null)result.add(p.optString("sign"));}return result;}
    private void cleanup(JSONObject j){for(String s:files(j))delete(s);}
    private String saveBitmap(Bitmap b,boolean sign)throws IOException{String n=UUID.randomUUID().toString()+(sign?".png":".jpg");File f=file(n);try(OutputStream out=new FileOutputStream(f)){if(!b.compress(sign?Bitmap.CompressFormat.PNG:Bitmap.CompressFormat.JPEG,85,out))throw new IOException("Falha na imagem");}catch(IOException e){f.delete();throw e;}return n;}
    private void preview(LinearLayout p,String name){File f=file(name);if(f==null||!f.exists())return;Bitmap b=BitmapFactory.decodeFile(f.getAbsolutePath());if(b==null)return;ImageView iv=new ImageView(a);iv.setImageBitmap(b);iv.setScaleType(ImageView.ScaleType.FIT_CENTER);iv.setAdjustViewBounds(true);iv.setMaxHeight(a.dp(160));a.add(p,iv,4);}
    void result(int req,int result,Intent data){
        if(result!=Activity.RESULT_OK||data==null||data.getData()==null)return;
        if(req==PICK_PHOTO&&active!=null){Form f=active;try{
            Uri uri=data.getData();BitmapFactory.Options bounds=new BitmapFactory.Options();bounds.inJustDecodeBounds=true;try(InputStream in=a.getContentResolver().openInputStream(uri)){BitmapFactory.decodeStream(in,null,bounds);}
            if(bounds.outWidth<=0||bounds.outHeight<=0)throw new IOException("Imagem inválida");BitmapFactory.Options opt=new BitmapFactory.Options();opt.inSampleSize=1;while(Math.max(bounds.outWidth,bounds.outHeight)/opt.inSampleSize>1600)opt.inSampleSize*=2;
            Bitmap bitmap;try(InputStream in=a.getContentResolver().openInputStream(uri)){bitmap=BitmapFactory.decodeStream(in,null,opt);}if(bitmap==null)throw new IOException("Imagem inválida");String n=saveBitmap(bitmap,false);f.created.add(n);f.photos.put(n);refreshPhotos(f);
        }catch(Exception e){toast("Não foi possível importar a foto.");}}
        if(req==SAVE_PDF&&export!=null){Store.Operation o=export;export=null;try(OutputStream out=a.getContentResolver().openOutputStream(data.getData())){if(out==null)throw new IOException();writePdf(o,exportName,out);toast("PDF salvo.");}catch(Exception e){toast("Não foi possível gerar o PDF.");}}
    }
    private String reportText(Store.Operation o){JSONObject j=json(o.data());StringBuilder b=new StringBuilder();for(String key:new String[]{"worker","extra","due","state","body"}){String v=j.optString(key);if(!v.isEmpty())b.append(key.equals("worker")?"Trabalhador: ":key.equals("due")?"Prazo: ":key.equals("state")?"Situação: ":"").append(v).append("\n\n");}JSONArray checks=j.optJSONArray("checks");if(checks!=null)for(int i=0;i<checks.length();i++){JSONObject c=checks.optJSONObject(i);if(c!=null)b.append(c.optString("item")).append(" — ").append(c.optString("state")).append("\n");}JSONArray people=j.optJSONArray("people");if(people!=null){b.append("\nParticipantes:\n");for(int i=0;i<people.length();i++){JSONObject p=people.optJSONObject(i);if(p!=null)b.append(p.optString("name")).append("\n");}}return b.toString();}
    private void export(Store.Operation o){export=o;exportName=a.workName();try{Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT);i.addCategory(Intent.CATEGORY_OPENABLE);i.setType("application/pdf");i.putExtra(Intent.EXTRA_TITLE,"SST-ONE-"+o.kind()+"-"+o.day()+"-"+o.id()+".pdf");a.startActivityForResult(i,SAVE_PDF);}catch(Exception e){export=null;toast("Seletor de arquivos indisponível.");}}
    private void writePdf(Store.Operation o,String work,OutputStream out)throws IOException{
        PdfDocument doc=new PdfDocument();try{Paint p=new Paint(Paint.ANTI_ALIAS_FLAG);p.setTextSize(12);String text=o.title()+"\nObra: "+work+"\nData: "+pretty(o.day())+"\nTipo: "+name(o.kind())+"\n\n"+reportText(o)+"\nRegistro auxiliar; não constitui autorização de serviço.";
        List<String> lines=new ArrayList<>();for(String paragraph:text.split("\n",-1)){if(paragraph.isEmpty()){lines.add("");continue;}String rest=paragraph;while(!rest.isEmpty()){int n=p.breakText(rest,true,515,null);if(n<=0)n=1;if(n<rest.length()){int space=rest.lastIndexOf(' ',n-1);if(space>0)n=space;}lines.add(rest.substring(0,n));rest=rest.substring(n).trim();}}
        int pageNo=0;for(int start=0;start<lines.size();start+=43){PdfDocument.Page page=pdfPage(doc,++pageNo);Canvas c=page.getCanvas();p.setColor(Color.BLACK);p.setTextSize(12);int y=96;for(int i=start;i<Math.min(start+43,lines.size());i++){c.drawText(lines.get(i),40,y,p);y+=16;}doc.finishPage(page);}
        JSONObject j=json(o.data());JSONArray photos=j.optJSONArray("photos");if(photos!=null)for(int i=0;i<photos.length();i++)if(pdfImage(doc,++pageNo,photos.optString(i),"Evidência fotográfica "+(i+1))){}else pageNo--;
        JSONArray people=j.optJSONArray("people");if(people!=null)for(int i=0;i<people.length();i++){JSONObject person=people.optJSONObject(i);if(person!=null){if(!pdfImage(doc,++pageNo,person.optString("sign"),"Presença: "+person.optString("name")))pageNo--;}}
        doc.writeTo(out);}finally{doc.close();}
    }
    private PdfDocument.Page pdfPage(PdfDocument doc,int n){PdfDocument.Page page=doc.startPage(new PdfDocument.PageInfo.Builder(595,842,n).create());Canvas c=page.getCanvas();Paint p=new Paint(Paint.ANTI_ALIAS_FLAG);p.setColor(0xFFF5C518);c.drawRect(0,0,595,62,p);p.setColor(Color.BLACK);p.setTextSize(24);p.setTypeface(Typeface.DEFAULT_BOLD);c.drawText("SST ONE",40,39,p);p.setTextSize(11);c.drawText("INDUSTRIAL EDITION",360,39,p);p.setTypeface(Typeface.DEFAULT);p.setColor(0xFF555555);c.drawText("Registro profissional auxiliar  •  Página "+n,40,810,p);return page;}
    private boolean pdfImage(PdfDocument doc,int n,String name,String caption){File f=file(name);if(f==null||!f.exists())return false;Bitmap b=BitmapFactory.decodeFile(f.getAbsolutePath());if(b==null)return false;PdfDocument.Page page=pdfPage(doc,n);Canvas c=page.getCanvas();Paint p=new Paint(Paint.ANTI_ALIAS_FLAG|Paint.FILTER_BITMAP_FLAG);p.setTextSize(13);p.setColor(Color.BLACK);c.drawText(caption.substring(0,Math.min(70,caption.length())),40,91,p);float scale=Math.min(515f/b.getWidth(),650f/b.getHeight());c.drawBitmap(b,null,new RectF(40,110,40+b.getWidth()*scale,110+b.getHeight()*scale),p);doc.finishPage(page);return true;}
    private void toast(String s){Toast.makeText(a,s,Toast.LENGTH_LONG).show();}
}
