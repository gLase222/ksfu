import React from "react";
import Shopping from "./Shopping.jsx";
import FormAdd from "./FormAdd.jsx";
import List,{Post} from "./List.jsx";
export default function AppView({products,saveProduct,removeProduct,posts,addPost,removePost}) {
  const params = new URLSearchParams(location.search);
  const task = params.get("task");
  let content;
  if (task === "shop") content = <Shopping products={products} save={saveProduct} remove={removeProduct}/>;
  else if (task === "posts") content = <><h1>Публикации</h1><FormAdd add={addPost}/><List posts={posts} remove={removePost}/></>;
  else if (task === "journal") {
    const back = <a href="?task=journal">К списку публикаций</a>;
    if (params.get("page") === "new") content = <>{back}<h1>Новая публикация</h1><FormAdd add={post=>{addPost(post);location.assign("?task=journal");}}/></>;
    else if (params.has("id")) {
      const post=posts.find(p=>p.id===params.get("id"));
      content=<>{back}{post?<Post post={post}/>:<h1>Публикация не найдена</h1>}</>;
    } else content=<><h1>Журнал</h1><a href="?task=journal&page=new">Создать публикацию</a><List posts={posts} remove={removePost} linked/></>;
  } else content=<><h1>Приложения Redux</h1><ol><li><a href="?task=shop">Калькулятор покупок</a></li><li><a href="?task=posts">Публикации</a></li><li><a href="?task=journal">Журнал с навигацией</a></li></ol></>;
  return <main>{task && <nav><a href="./index.html">К списку заданий</a></nav>}{content}</main>;
}
