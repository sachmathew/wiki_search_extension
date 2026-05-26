let lookup_timer;

const body = document.getElementsByTagName("body")[0];

async function get_selected_text_in_tab(tab_id) {
    try {
        const result = await browser.scripting.executeScript({
            target: {
                tabId: tab_id,
            },
            func: () => window.getSelection().toString()
        });
        const texts = result.map((r) => r.result);
        if(texts) {
            console.log(`selected text on active tab: ${texts}`)
            return texts;
        } else {
            console.log(`no text selected in active tab?`)
        }
    } catch(error) {
        console.log(error);
    }
}

async function get_selected_text() {
    try {
        const tabs = await browser.tabs.query({active: true, currentWindow: true})
        console.log(tabs[0].url);
        const text = await get_selected_text_in_tab(tabs[0].id);
        return text;
    } catch(error) {
        console.log(error);
    }
}

async function wiki_lookup(text) {
    const params = new URLSearchParams();
    params.append("action", "query");
    params.append("list", "search");
    //params.append("prop", "info");
    params.append("origin","*");
    params.append("srsearch", text);
    params.append("format", "json");
    try {
        const response = await fetch(`https://en.wikipedia.org/w/api.php?${params}`);
        if(!response.ok) throw new Error(`Response status: ${response.status}`);
        const data = await response.json();
        console.log(data.query);
        render(data.query.search);
    } catch (error) {
        console.error(`Error: ${error}`);
    }
}

function render(search){
    body.replaceChildren();
    search.forEach(element => render_search_item(element));
}

function render_search_item(search_item) {
    const search_container = document.createElement("div");
    search_container.className = "search_container";
    const search_title = document.createElement("h3");
    //const search_link = document.createElement("a");
    const search_description = document.createElement("p");
    search_title.textContent = search_item.title;
    const search_link = `https://en.wikipedia.org/wiki/${text_to_search_key(search_item.title)}`;
    search_description.innerHTML = search_item.snippet + `... <a href=${search_link} target="_blank">(more)</a>`;
    
    //search_title.appendChild(search_link);
    search_container.appendChild(search_title);
    search_container.appendChild(search_description);
    body.appendChild(search_container)
}

function text_to_search_key(text) {
    return text.replace(" ", "_");
}

async function lookup_selection() {
    clearTimeout(lookup_timer);
    try {
        const search = await get_selected_text();
        console.log(`Search: ${search}`);
        if(search) {
            lookup_timer = setTimeout(wiki_lookup, 1000, search);
        }
    } catch (error) {
        console.log(error);
    }
}

lookup_selection();
document.onselectionchange = lookup_selection;

//https://en.wikipedia.org/w/api.php?action=query&list=search&prop=info&origin=*&srlimit=25&utf8=&format=json&srsearch=SEARCH_QUERY